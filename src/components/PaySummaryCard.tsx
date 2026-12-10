import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { PayBreakdown } from "../utils/deductions";
import { colors, radius, spacing } from "../theme";
import { formatCurrency } from "../utils/pay";

type Props = {
  breakdown: PayBreakdown;
  workDayCount: number;
  totalHours: number;
  hourlyRate: number;
  stateCode: string;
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
}: Props) {
  return (
    <LinearGradient
      colors={[colors.primary, "#6366F1", "#8B5CF6"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <Text style={styles.label}>Estimated take-home</Text>
      <Text style={styles.amount}>{formatCurrency(breakdown.net)}</Text>
      <Text style={styles.gross}>
        Gross {formatCurrency(breakdown.gross)} · {stateCode}
        {!breakdown.stateHasIncomeTax ? " (no state tax)" : ""}
      </Text>

      <View style={styles.deductionsBox}>
        <DeductionLine
          label={`Federal (~${breakdown.federalRateUsed.toFixed(1)}%)`}
          amount={breakdown.federalTax}
        />
        <DeductionLine
          label={
            breakdown.stateHasIncomeTax
              ? `State ${stateCode} (~${breakdown.stateRateUsed.toFixed(2)}%)`
              : `State ${stateCode}`
          }
          amount={breakdown.stateTax}
          muted={!breakdown.stateHasIncomeTax}
        />
        <DeductionLine label="FICA" amount={breakdown.ficaTotal} muted />
        <DeductionLine label="Insurance" amount={breakdown.insuranceTotal} muted />
        <DeductionLine label="Other deductions" amount={breakdown.otherDeductions} muted />
      </View>

      <View style={styles.row}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{workDayCount}</Text>
          <Text style={styles.statLabel}>Work days</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{totalHours.toFixed(1)}h</Text>
          <Text style={styles.statLabel}>Hours</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formatCurrency(hourlyRate)}</Text>
          <Text style={styles.statLabel}>Rate</Text>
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
  label: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.3,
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