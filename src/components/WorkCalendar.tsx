import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import { useSettings } from "../context/SettingsContext";
import { useWorkDays } from "../context/WorkDaysContext";
import { colors, radius, spacing } from "../theme";
import { parseDateKey } from "../utils/pay";

type SelectionMode = "single" | "range";

type MarkedDates = Record<
  string,
  {
    selected?: boolean;
    disabled?: boolean;
    disableTouchEvent?: boolean;
    customStyles?: {
      container?: object;
      text?: object;
    };
  }
>;

function isWeekendKey(key: string): boolean {
  const day = parseDateKey(key).getDay();
  return day === 0 || day === 6;
}

export function WorkCalendar() {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();
  const {
    selectedDays,
    loaded,
    rangeAnchor,
    toggleDay,
    rangeDayPress,
    cancelRange,
    calendarJumpToMonth,
  } = useWorkDays();
  const [mode, setMode] = useState<SelectionMode>("single");
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const didRestoreMonth = useRef(false);

  useEffect(() => {
    if (calendarJumpToMonth) {
      setCurrentMonth(calendarJumpToMonth);
    }
  }, [calendarJumpToMonth]);

  useEffect(() => {
    if (!loaded || didRestoreMonth.current || selectedDays.length === 0) return;
    didRestoreMonth.current = true;
    setCurrentMonth(selectedDays[0].slice(0, 7));
  }, [loaded, selectedDays]);

  const markedDates = useMemo((): MarkedDates => {
    const marks: MarkedDates = {};
    for (const key of selectedDays) {
      marks[key] = {
        selected: true,
        customStyles: {
          container: {
            backgroundColor: colors.selected,
            borderRadius: radius.sm,
          },
          text: { color: colors.textOnPrimary, fontWeight: "700" },
        },
      };
    }
    if (rangeAnchor) {
      marks[rangeAnchor] = {
        ...marks[rangeAnchor],
        customStyles: {
          container: {
            backgroundColor: colors.accent,
            borderRadius: radius.sm,
            borderWidth: 2,
            borderColor: colors.primaryDark,
          },
          text: { color: colors.textOnPrimary, fontWeight: "800" },
        },
      };
    }
    return marks;
  }, [selectedDays, rangeAnchor]);

  const onDayPress = (day: DateData) => {
    if (settings.excludeWeekends && isWeekendKey(day.dateString)) return;
    if (mode === "single") {
      toggleDay(day.dateString, settings.excludeWeekends);
    } else {
      rangeDayPress(day.dateString, settings.excludeWeekends);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.toolbar}>
        <View style={styles.modeSwitch}>
          <Pressable
            style={[styles.modeBtn, mode === "single" && styles.modeBtnActive]}
            onPress={() => {
              cancelRange();
              setMode("single");
            }}
          >
            <Text
              style={[styles.modeText, mode === "single" && styles.modeTextActive]}
            >
              {t("calendar.modeSingle")}
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeBtn, mode === "range" && styles.modeBtnActive]}
            onPress={() => setMode("range")}
          >
            <Text
              style={[styles.modeText, mode === "range" && styles.modeTextActive]}
            >
              {t("calendar.modeRange")}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.hint}>
          {mode === "single"
            ? t("calendar.hintSingle")
            : rangeAnchor
              ? t("calendar.hintRangeEnd")
              : t("calendar.hintRangeStart")}
        </Text>
        {mode === "range" && rangeAnchor ? (
          <Pressable onPress={cancelRange} hitSlop={8}>
            <Text style={styles.cancel}>{t("common.cancel")}</Text>
          </Pressable>
        ) : null}
      </View>
      <Calendar
        key={`${i18n.language}-${currentMonth}`}
        current={`${currentMonth}-01`}
        onMonthChange={(m) => setCurrentMonth(m.dateString.slice(0, 7))}
        markingType="custom"
        markedDates={markedDates}
        onDayPress={onDayPress}
        firstDay={0}
        disabledDaysIndexes={settings.excludeWeekends ? [0, 6] : undefined}
        theme={{
          backgroundColor: colors.surface,
          calendarBackground: colors.surface,
          textSectionTitleColor: colors.textSecondary,
          selectedDayBackgroundColor: colors.selected,
          selectedDayTextColor: colors.textOnPrimary,
          todayTextColor: colors.primary,
          dayTextColor: colors.text,
          textDisabledColor: colors.weekendText,
          arrowColor: colors.primary,
          monthTextColor: colors.text,
          textDayFontWeight: "500",
          textMonthFontWeight: "700",
          textDayHeaderFontWeight: "600",
        }}
        style={styles.calendar}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  toolbar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.selectedLight,
  },
  modeSwitch: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: 3,
  },
  modeBtn: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm - 2,
  },
  modeBtnActive: {
    backgroundColor: colors.primary,
  },
  modeText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  modeTextActive: {
    color: colors.textOnPrimary,
  },
  hint: {
    flex: 1,
    fontSize: 11,
    color: colors.primaryDark,
    fontWeight: "500",
    minWidth: 120,
  },
  cancel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  calendar: {
    paddingBottom: spacing.sm,
  },
});