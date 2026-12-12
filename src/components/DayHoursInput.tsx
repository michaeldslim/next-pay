import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors, radius, spacing } from "../theme";
import {
  formatHoursDisplay,
  isPartialHoursText,
  parseHoursText,
} from "../utils/hoursInput";

type Props = {
  hours: number;
  onCommit: (hours: number) => void;
  accessibilityLabel?: string;
};

export function DayHoursInput({ hours, onCommit, accessibilityLabel }: Props) {
  const { t } = useTranslation();
  const [text, setText] = useState(() => formatHoursDisplay(hours));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setText(formatHoursDisplay(hours));
    }
  }, [hours, focused]);

  const commitFromText = (raw: string) => {
    const parsed = parseHoursText(raw);
    if (parsed === null) {
      setText(formatHoursDisplay(hours));
      return;
    }
    const clamped = Math.min(24, Math.max(0, parsed));
    onCommit(clamped);
    setText(formatHoursDisplay(clamped));
  };

  return (
    <View style={styles.hoursWrap}>
      <TextInput
        style={styles.hoursInput}
        keyboardType="decimal-pad"
        value={text}
        onChangeText={(raw) => {
          const normalized = raw.replace(",", ".");
          if (!isPartialHoursText(normalized)) return;
          setText(normalized);
          const parsed = parseHoursText(normalized);
          if (parsed !== null) onCommit(Math.min(24, Math.max(0, parsed)));
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          commitFromText(text);
        }}
        selectTextOnFocus
        accessibilityLabel={accessibilityLabel ?? t("workDays.hoursA11y")}
      />
      <Text style={styles.hoursLabel}>{t("common.hoursShort")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hoursWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
  },
  hoursInput: {
    minWidth: 56,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "right",
    paddingVertical: spacing.xs,
    color: colors.text,
  },
  hoursLabel: {
    color: colors.textSecondary,
    fontWeight: "600",
    marginLeft: 2,
  },
});