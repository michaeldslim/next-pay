import React from "react";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { DayHoursInput } from "./DayHoursInput";
import { useSettings } from "../context/SettingsContext";
import { useWorkDays } from "../context/WorkDaysContext";
import { colors, radius, spacing } from "../theme";
import { formatCurrency, parseDateKey } from "../utils/pay";

type Props = {
  hourlyRate: number;
};

export function SelectedDaysList({ hourlyRate }: Props) {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const { selectedDays, hoursByDay, setDayHours, clearSelection } = useWorkDays();

  const confirmClear = () => {
    Alert.alert(t("workDays.clearConfirmTitle"), t("workDays.clearConfirmMessage"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.clearAll"),
        style: "destructive",
        onPress: clearSelection,
      },
    ]);
  };

  const formatDayLabel = (key: string): string => {
    const d = parseDateKey(key);
    const weekday = t(`weekday.${d.getDay()}`);
    return `${d.getMonth() + 1}/${d.getDate()} (${weekday})`;
  };

  if (selectedDays.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>{t("workDays.emptyTitle")}</Text>
        <Text style={styles.emptySub}>{t("workDays.emptySub")}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t("workDays.title")}</Text>
        <Pressable onPress={confirmClear} hitSlop={8}>
          <Text style={styles.clear}>{t("common.clearAll")}</Text>
        </Pressable>
      </View>
      <View style={styles.list}>
        {selectedDays.map((key) => {
          const hours = hoursByDay[key] ?? settings.defaultHoursPerDay;
          const dayPay = hours * hourlyRate;
          return (
            <View key={key} style={styles.row}>
              <View style={styles.rowLeft}>
                <Text style={styles.date}>{formatDayLabel(key)}</Text>
                <Text style={styles.subPay}>{formatCurrency(dayPay)}</Text>
              </View>
              <DayHoursInput
                hours={hours}
                onCommit={(h) => setDayHours(key, h)}
                accessibilityLabel={t("workDays.hoursA11y")}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    paddingBottom: spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  clear: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowLeft: {
    flex: 1,
  },
  date: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  subPay: {
    fontSize: 13,
    color: colors.success,
    fontWeight: "600",
    marginTop: 2,
  },
  empty: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  emptySub: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.xs,
    lineHeight: 20,
  },
});