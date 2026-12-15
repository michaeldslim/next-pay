import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import type { PayBreakdown } from "../utils/deductions";
import { colors, radius, spacing } from "../theme";
import { formatScheduleDate } from "../utils/formatScheduleDate";
import { formatCurrency } from "../utils/pay";

type Props = {
  breakdown: PayBreakdown;
  workDayCount: number;
  totalHours: number;
  hourlyRate: number;
  stateCode: string;
  payPeriodPayDate?: string | null;
};

function DeductionLine({
  label,
  amount,
  muted,
}: {
  label: string;
  amount: number;
  muted?: boolean;
}) {
  if (amount <= 0 && muted) return null;
  return (
    <View style={styles.deductionRow}>
      <Text style={styles.deductionLabel}>{label}</Text>
      <Text style={styles.deductionAmount}>−{formatCurrency(amount)}</Text>
    </View>
  );
}

export function PaySummaryCard({
  breakdown,
  workDayCount,
  totalHours,
  hourlyRate,
  stateCode,
  payPeriodPayDate,
}: Props) {
  const { t, i18n } = useTranslation();

  return (
    <LinearGradient
      colors={[colors.primary, "#6366F1", "#8B5CF6"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.labelRow}>
        <Text style={styles.label}>{t("summary.takeHome")}</Text>
        {payPeriodPayDate ? (
          <Text style={styles.payday}>
            {t("summary.payday", {
              date: formatScheduleDate(payPeriodPayDate, i18n.language),
            })}
          </Text>
        ) : null}
      </View>
      <Text style={styles.amount}>{formatCurrency(breakdown.net)}</Text>
      <Text style={styles.gross}>
        {t("summary.grossLine", {
          amount: formatCurrency(breakdown.gross),
          state: stateCode,
        })}
        {!breakdown.stateHasIncomeTax ? t("summary.noStateTax") : ""}
      </Text>

      <View style={styles.deductionsBox}>
        <DeductionLine
          label={t("summary.federal", {
            rate: breakdown.federalRateUsed.toFixed(1),
          })}
          amount={breakdown.federalTax}
        />
        <DeductionLine
          label={
            breakdown.stateHasIncomeTax
              ? t("summary.stateWithTax", {
                  code: stateCode,
                  rate: breakdown.stateRateUsed.toFixed(2),
                })
              : t("summary.stateNoTax", { code: stateCode })
          }
          amount={breakdown.stateTax}
          muted={!breakdown.stateHasIncomeTax}
        />
        <DeductionLine label={t("summary.fica")} amount={breakdown.ficaTotal} muted />
        <DeductionLine
          label={t("summary.insurance")}
          amount={breakdown.insuranceTotal}
          muted
        />
        <DeductionLine
          label={t("summary.otherDeductions")}
          amount={breakdown.otherDeductions}
          muted
        />
      </View>

      <View style={styles.row}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{workDayCount}</Text>
          <Text style={styles.statLabel}>{t("summary.workDays")}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {totalHours.toFixed(1)}
            {t("common.hoursShort")}
          </Text>
          <Text style={styles.statLabel}>{t("summary.hours")}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formatCurrency(hourlyRate)}</Text>
          <Text style={styles.statLabel}>{t("summary.rate")}</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginHorizontal: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  labelRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  label: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  payday: {
    color: "rgba(255,255,255,0.95)",
    fontSize: 13,
    fontWeight: "700",
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: "hidden",
  },
  amount: {
    color: colors.textOnPrimary,
    fontSize: 40,
    fontWeight: "800",
    marginTop: spacing.xs,
  },
  gross: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    fontWeight: "500",
    marginBottom: spacing.sm,
  },
  deductionsBox: {
    backgroundColor: "rgba(0,0,0,0.12)",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
    gap: 4,
  },
  deductionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  deductionLabel: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    fontWeight: "500",
  },
  deductionAmount: {
    color: "rgba(255,255,255,0.95)",
    fontSize: 12,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    color: colors.textOnPrimary,
    fontSize: 16,
    fontWeight: "700",
  },
  statLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 11,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
});