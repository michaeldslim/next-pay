import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { PayPeriod } from "../data/paySchedules/types";
import {
  findCurrentPayPeriodIndex,
  isPayPeriodPast,
} from "../data/paySchedules/payPeriodFocus";
import { resolvePaySchedule } from "../data/paySchedules/paySchedule";
import { useSettings } from "../context/SettingsContext";
import { useWorkDays } from "../context/WorkDaysContext";
import { colors, spacing } from "../theme";
import { formatPayPeriodLines } from "../utils/formatPayPeriodLines";
import { formatScheduleDate } from "../utils/formatScheduleDate";
import { toDateKey } from "../utils/pay";

type Props = {
  visible: boolean;
  onClose: () => void;
};

function PeriodRow({
  period,
  language,
  isPast,
  onLayout,
  onPress,
}: {
  period: PayPeriod;
  language: string;
  isPast: boolean;
  onLayout: (y: number) => void;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const payLabel = formatScheduleDate(period.payDate, language);
  const weekLines = formatPayPeriodLines(period, language);

  return (
    <Pressable
      style={[styles.row, isPast && styles.rowPast]}
      onPress={onPress}
      onLayout={(e) => onLayout(e.nativeEvent.layout.y)}
    >
      <View style={styles.rowMain}>
        <Text style={[styles.rowPay, isPast && styles.rowTextPast]}>
          {t("paySchedule.payOn", { date: payLabel })}
        </Text>
        {weekLines.map((line) => (
          <Text key={line} style={[styles.rowPeriod, isPast && styles.rowTextPast]}>
            {line}
          </Text>
        ))}
      </View>
      <Ionicons
        name="chevron-forward"
        size={18}
        color={isPast ? colors.weekendText : colors.textSecondary}
      />
    </Pressable>
  );
}

export function PayScheduleSheet({ visible, onClose }: Props) {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();
  const { applyPayPeriod } = useWorkDays();
  const [year, setYear] = useState(() => new Date().getFullYear());

  const schedule = useMemo(
    () => resolvePaySchedule(year, settings.payFrequency),
    [year, settings.payFrequency]
  );

  const todayKey = useMemo(
    () => (visible ? toDateKey(new Date()) : ""),
    [visible]
  );

  const focusIndex = useMemo(
    () => findCurrentPayPeriodIndex(schedule.periods, todayKey),
    [schedule.periods, todayKey]
  );

  const scrollRef = useRef<ScrollView>(null);
  const rowOffsetsRef = useRef<Record<number, number>>({});
  const didScrollRef = useRef(false);

  useEffect(() => {
    if (!visible) {
      didScrollRef.current = false;
      rowOffsetsRef.current = {};
      return;
    }
    didScrollRef.current = false;
    rowOffsetsRef.current = {};
  }, [visible, year, settings.payFrequency, schedule.periods.length]);

  const scrollToFocus = useCallback(
    (y: number) => {
      if (!visible || didScrollRef.current || focusIndex < 0) return;
      didScrollRef.current = true;
      scrollRef.current?.scrollTo({
        y: Math.max(0, y - spacing.md),
        animated: true,
      });
    },
    [focusIndex, visible]
  );

  const onRowLayout = useCallback(
    (index: number, y: number) => {
      rowOffsetsRef.current[index] = y;
      if (index === focusIndex) {
        scrollToFocus(y);
      }
    },
    [focusIndex, scrollToFocus]
  );

  const confirmApply = (period: PayPeriod) => {
    const payLabel = formatScheduleDate(period.payDate, i18n.language);
    const weekLines = formatPayPeriodLines(period, i18n.language).join("\n");

    Alert.alert(
      t("paySchedule.applyTitle"),
      t("paySchedule.applyMessage", {
        payDate: payLabel,
        weeks: weekLines,
      }),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("paySchedule.applyMerge"),
          onPress: () => {
            applyPayPeriod(period, {
              mode: "merge",
              defaultHours: settings.defaultHoursPerDay,
              excludeWeekends: settings.excludeWeekends,
            });
            onClose();
          },
        },
        {
          text: t("paySchedule.applyReplace"),
          style: "destructive",
          onPress: () => {
            applyPayPeriod(period, {
              mode: "replace",
              defaultHours: settings.defaultHoursPerDay,
              excludeWeekends: settings.excludeWeekends,
            });
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
        <View style={styles.header}>
          <Text style={styles.title}>{t("paySchedule.title")}</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.close}>{t("paySchedule.close")}</Text>
          </Pressable>
        </View>

        <View style={styles.yearRow}>
          <Pressable
            style={styles.yearBtn}
            onPress={() => setYear((y) => y - 1)}
            accessibilityLabel={t("paySchedule.prevYear")}
          >
            <Ionicons name="chevron-back" size={22} color={colors.primary} />
          </Pressable>
          <Text style={styles.yearText}>{year}</Text>
          <Pressable
            style={styles.yearBtn}
            onPress={() => setYear((y) => y + 1)}
            accessibilityLabel={t("paySchedule.nextYear")}
          >
            <Ionicons name="chevron-forward" size={22} color={colors.primary} />
          </Pressable>
        </View>

        <Text style={styles.subtitle}>{schedule.label}</Text>

        <ScrollView
          ref={scrollRef}
          style={styles.list}
          keyboardShouldPersistTaps="handled"
        >
          {schedule.periods.length === 0 ? (
            <Text style={styles.empty}>{t("paySchedule.empty")}</Text>
          ) : (
            schedule.periods.map((period, index) => (
              <PeriodRow
                key={`${period.payDate}-${period.periodStart}`}
                period={period}
                language={i18n.language}
                isPast={todayKey ? isPayPeriodPast(period, todayKey) : false}
                onLayout={(y) => onRowLayout(index, y)}
                onPress={() => confirmApply(period)}
              />
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  close: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  yearRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  yearBtn: {
    padding: spacing.xs,
  },
  yearText: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    minWidth: 64,
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  list: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  rowPast: {
    backgroundColor: colors.surfaceMuted,
  },
  rowTextPast: {
    color: colors.weekendText,
  },
  rowMain: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  rowPay: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  rowPeriod: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textSecondary,
  },
  empty: {
    textAlign: "center",
    color: colors.textSecondary,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
  },
});