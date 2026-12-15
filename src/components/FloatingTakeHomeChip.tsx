import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Animated, Platform, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme";
import { formatScheduleDate } from "../utils/formatScheduleDate";
import { formatCurrency } from "../utils/pay";

type Props = {
  visible: boolean;
  netPay: number;
  grossPay: number;
  payPeriodPayDate?: string | null;
};

export function FloatingTakeHomeChip({
  visible,
  netPay,
  grossPay,
  payPeriodPayDate,
}: Props) {
  const { t, i18n } = useTranslation();
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: visible ? 1 : 0,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: visible ? 1 : 0.92,
        friction: 8,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, opacity, scale]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrap,
        {
          opacity,
          transform: [{ scale }],
        },
      ]}
    >
      <LinearGradient
        colors={[colors.primary, "#5B52F0", "#7C3AED"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.chip}
      >
        <View style={styles.row}>
          <View style={styles.textBlock}>
            <Text style={styles.label} numberOfLines={2}>
              {payPeriodPayDate
                ? `${t("chip.takeHome")} · ${t("summary.payday", {
                    date: formatScheduleDate(payPeriodPayDate, i18n.language),
                  })}`
                : t("chip.takeHome")}
            </Text>
            <Text style={styles.amount}>{formatCurrency(netPay)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.grossBlock}>
            <Text style={styles.grossLabel}>{t("chip.gross")}</Text>
            <Text style={styles.grossAmount}>{formatCurrency(grossPay)}</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: spacing.md,
    right: spacing.md,
    top: spacing.sm,
    zIndex: 20,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.45,
        shadowRadius: 18,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  chip: {
    borderRadius: radius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.35)",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  textBlock: {
    flex: 1,
    alignItems: "center",
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "rgba(255,255,255,0.88)",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  amount: {
    fontSize: 28,
    fontWeight: "900",
    color: colors.textOnPrimary,
    marginTop: 2,
    letterSpacing: -0.5,
  },
  divider: {
    width: 1,
    height: 44,
    backgroundColor: "rgba(255,255,255,0.3)",
    marginHorizontal: spacing.md,
  },
  grossBlock: {
    alignItems: "center",
    minWidth: 88,
  },
  grossLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255,255,255,0.75)",
  },
  grossAmount: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.textOnPrimary,
    marginTop: 4,
  },
});