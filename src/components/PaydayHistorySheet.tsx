import React from "react";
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
import type { PaydayLedgerDeductions } from "../data/paydayLedger/types";
import { usePaydayLedger } from "../context/PaydayLedgerContext";
import { useSettings } from "../context/SettingsContext";
import { colors, radius, spacing } from "../theme";
import { formatScheduleDate } from "../utils/formatScheduleDate";
import { ledgerDeductionsForEntry } from "../utils/paydaySnapshot";
import { formatCurrency } from "../utils/pay";

type Props = {
  visible: boolean;
  onClose: () => void;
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

function DeductionsBlock({
  deductions,
  stateCode,
}: {
  deductions: PaydayLedgerDeductions;
  stateCode: string;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.deductionsBox}>
      <DeductionLine
        label={t("summary.federal", {
          rate: deductions.federalRateUsed.toFixed(1),
        })}
        amount={deductions.federalTax}
      />
      <DeductionLine
        label={
          deductions.stateHasIncomeTax
            ? t("summary.stateWithTax", {
                code: stateCode,
                rate: deductions.stateRateUsed.toFixed(2),
              })
            : t("summary.stateNoTax", { code: stateCode })
        }
        amount={deductions.stateTax}
        muted={!deductions.stateHasIncomeTax}
      />
      <DeductionLine label={t("summary.fica")} amount={deductions.ficaTotal} />
      <DeductionLine
        label={t("summary.insurance")}
        amount={deductions.insuranceTotal}
        muted
      />
      <DeductionLine
        label={t("summary.otherDeductions")}
        amount={deductions.otherDeductions}
        muted
      />
    </View>
  );
}

export function PaydayHistorySheet({ visible, onClose }: Props) {
  const { t, i18n } = useTranslation();
  const { settings } = useSettings();
  const { entries, removeEntry } = usePaydayLedger();
  const lang = i18n.language;

  const confirmDelete = (payDate: string, payLabel: string) => {
    Alert.alert(
      t("paydayHistory.deleteConfirmTitle"),
      t("paydayHistory.deleteConfirmMessage", { date: payLabel }),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("paydayHistory.delete"),
          style: "destructive",
          onPress: () => removeEntry(payDate),
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
        <View style={styles.header}>
          <Text style={styles.title}>{t("paydayHistory.title")}</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.close}>{t("paySchedule.close")}</Text>
          </Pressable>
        </View>
        <Text style={styles.subtitle}>{t("paydayHistory.subtitle")}</Text>

        <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
          {entries.length === 0 ? (
            <Text style={styles.empty}>{t("paydayHistory.empty")}</Text>
          ) : (
            entries.map((entry) => {
              const payLabel = formatScheduleDate(entry.payDate, lang);
              const { deductions, stateCode } = ledgerDeductionsForEntry(
                entry,
                settings
              );

              const paydayTitle = t("summary.payday", { date: payLabel });

              return (
                <View key={entry.payDate} style={styles.card}>
                  <Pressable
                    onLongPress={() => confirmDelete(entry.payDate, payLabel)}
                    delayLongPress={400}
                    accessibilityHint={t("paydayHistory.deleteHint")}
                  >
                    <Text style={styles.payDate}>{paydayTitle}</Text>
                  </Pressable>

                  <View style={styles.row}>
                    <Text style={styles.label}>{t("paydayHistory.takeHome")}</Text>
                    <Text style={styles.net}>{formatCurrency(entry.net)}</Text>
                  </View>
                  <View style={styles.row}>
                    <Text style={styles.muted}>{t("paydayHistory.gross")}</Text>
                    <Text style={styles.mutedValue}>
                      {formatCurrency(entry.gross)}
                    </Text>
                  </View>

                  <DeductionsBlock
                    deductions={deductions}
                    stateCode={stateCode}
                  />

                  <Text style={styles.meta}>
                    {t("paydayHistory.meta", {
                      days: entry.workDayCount,
                      hours: entry.totalHours.toFixed(1),
                    })}
                  </Text>
                </View>
              );
            })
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
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    lineHeight: 18,
  },
  list: {
    flex: 1,
  },
  empty: {
    textAlign: "center",
    color: colors.textSecondary,
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
    lineHeight: 20,
  },
  card: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  payDate: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  net: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.primary,
  },
  muted: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  mutedValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  deductionsBox: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    gap: 6,
  },
  deductionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deductionLabel: {
    fontSize: 13,
    color: colors.text,
    flex: 1,
    paddingRight: spacing.sm,
  },
  deductionAmount: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  meta: {
    marginTop: spacing.sm,
    fontSize: 12,
    color: colors.textSecondary,
  },
});