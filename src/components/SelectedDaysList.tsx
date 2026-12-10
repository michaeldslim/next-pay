import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { DayHoursInput } from "./DayHoursInput";
import { useSettings } from "../context/SettingsContext";
import { useWorkDays } from "../context/WorkDaysContext";
import { colors, radius, spacing } from "../theme";
import { formatCurrency, parseDateKey } from "../utils/pay";

type Props = {
  hourlyRate: number;
};

function formatDayLabel(key: string): string {
  const d = parseDateKey(key);
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  return `${d.getMonth() + 1}/${d.getDate()} (${weekdays[d.getDay()]})`;
}

export function SelectedDaysList({ hourlyRate }: Props) {
  const { settings } = useSettings();
  const { selectedDays, hoursByDay, setDayHours, clearSelection } = useWorkDays();

  if (selectedDays.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>근무일을 선택해 주세요</Text>
        <Text style={styles.emptySub}>
          캘린더에서 날짜를 탭하거나 범위로 선택할 수 있어요.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>선택한 근무일</Text>
        <Pressable onPress={clearSelection} hitSlop={8}>
          <Text style={styles.clear}>전체 삭제</Text>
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