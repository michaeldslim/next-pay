import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FloatingTakeHomeChip } from "../components/FloatingTakeHomeChip";
import { PaySummaryCard } from "../components/PaySummaryCard";
import { Screen } from "../components/Screen";
import { SelectedDaysList } from "../components/SelectedDaysList";
import { PaydayHistorySheet } from "../components/PaydayHistorySheet";
import { PayScheduleSheet } from "../components/PayScheduleSheet";
import { SettingsSheet } from "../components/SettingsSheet";
import { WorkCalendar } from "../components/WorkCalendar";
import { useSettings } from "../context/SettingsContext";
import { useWorkDays } from "../context/WorkDaysContext";
import { colors, spacing } from "../theme";
import { calculatePayBreakdown } from "../utils/deductions";
import { calculateTotalPay } from "../utils/pay";

export function HomeScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { settings } = useSettings();
  const {
    selectedDays,
    hoursByDay,
    payPeriodPayDate,
    loaded: workDaysLoaded,
  } = useWorkDays();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [payScheduleOpen, setPayScheduleOpen] = useState(false);
  const [paydayHistoryOpen, setPaydayHistoryOpen] = useState(false);
  const [summaryBlockHeight, setSummaryBlockHeight] = useState(0);
  const [showFloatingChip, setShowFloatingChip] = useState(false);

  const { breakdown, totalHours } = useMemo(() => {
    let hours = 0;
    for (const key of selectedDays) {
      hours += hoursByDay[key] ?? settings.defaultHoursPerDay;
    }
    const gross = calculateTotalPay(
      selectedDays,
      hoursByDay,
      settings.defaultHoursPerDay,
      settings.hourlyRate
    );
    const breakdown = calculatePayBreakdown(gross, settings);
    return { breakdown, totalHours: hours };
  }, [selectedDays, hoursByDay, settings]);

  const onSummaryLayout = useCallback((e: LayoutChangeEvent) => {
    setSummaryBlockHeight(e.nativeEvent.layout.height);
  }, []);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      const calendarRevealY =
        summaryBlockHeight + spacing.md + spacing.sm;
      setShowFloatingChip(y >= calendarRevealY && selectedDays.length > 0);
    },
    [summaryBlockHeight, selectedDays.length]
  );

  const chipVisible =
    showFloatingChip &&
    selectedDays.length > 0 &&
    !settingsOpen &&
    !payScheduleOpen &&
    !paydayHistoryOpen;

  if (!workDaysLoaded) {
    return (
      <Screen style={styles.root} edges={["top", "left", "right"]}>
        <View />
      </Screen>
    );
  }

  return (
    <Screen style={styles.root} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>Next Pay</Text>
          <Text style={styles.tagline}>{t("home.tagline")}</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            style={styles.headerIconBtn}
            onPress={() => setPaydayHistoryOpen(true)}
            accessibilityLabel={t("home.paydayHistoryA11y")}
          >
            <Ionicons name="wallet-outline" size={24} color={colors.text} />
          </Pressable>
          <Pressable
            style={styles.headerIconBtn}
            onPress={() => setPayScheduleOpen(true)}
            accessibilityLabel={t("home.payScheduleA11y")}
          >
            <Ionicons name="calendar-outline" size={24} color={colors.text} />
          </Pressable>
          <Pressable
            style={styles.headerIconBtn}
            onPress={() => setSettingsOpen(true)}
            accessibilityLabel={t("home.settingsA11y")}
          >
            <Ionicons name="settings-outline" size={24} color={colors.text} />
          </Pressable>
        </View>
      </View>

      <View style={styles.scrollHost}>
        <FloatingTakeHomeChip
          visible={chipVisible}
          netPay={breakdown.net}
          grossPay={breakdown.gross}
          payPeriodPayDate={payPeriodPayDate}
        />

        <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.lg },
        ]}
        showsVerticalScrollIndicator
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        scrollEventThrottle={16}
        onScroll={onScroll}
      >
        <View onLayout={onSummaryLayout}>
          <PaySummaryCard
            breakdown={breakdown}
            workDayCount={selectedDays.length}
            totalHours={totalHours}
            hourlyRate={settings.hourlyRate}
            stateCode={settings.stateCode}
            payPeriodPayDate={payPeriodPayDate}
          />
        </View>
        <View style={styles.sectionGap} />
        <WorkCalendar />
        <SelectedDaysList hourlyRate={settings.hourlyRate} />
        </ScrollView>
      </View>

      <PaydayHistorySheet
        visible={paydayHistoryOpen}
        onClose={() => setPaydayHistoryOpen(false)}
      />
      <PayScheduleSheet
        visible={payScheduleOpen}
        onClose={() => setPayScheduleOpen(false)}
      />
      <SettingsSheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  appName: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  scrollHost: {
    flex: 1,
    position: "relative",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: spacing.sm,
  },
  sectionGap: {
    height: spacing.md,
  },
});