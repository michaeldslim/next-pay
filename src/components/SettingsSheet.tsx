import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  FILING_STATUS_LABELS,
  FilingStatus,
  NO_STATE_INCOME_TAX_NOTE,
  getStateByCode,
} from "../data/usStates";
import { useSettings } from "../context/SettingsContext";
import { colors, radius, spacing } from "../theme";
import { StatePicker } from "./StatePicker";

type Props = {
  visible: boolean;
  onClose: () => void;
};

function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

function NumericField({
  label,
  hint,
  value,
  onChange,
  suffix,
  fieldKey,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (n: number) => void;
  suffix: string;
  fieldKey: string;
}) {
  const [text, setText] = useState(String(value));

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <View style={styles.inputRow}>
        <TextInput
          key={fieldKey}
          style={styles.input}
          keyboardType="decimal-pad"
          value={text}
          onChangeText={(t) => {
            setText(t);
            const n = parseFloat(t.replace(",", "."));
            if (!Number.isNaN(n)) onChange(n);
          }}
          onBlur={() => setText(String(value))}
        />
        <Text style={styles.suffix}>{suffix}</Text>
      </View>
    </View>
  );
}

function SwitchRow({
  label,
  hint,
  value,
  onValueChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.switchRow}>
      <View style={styles.switchText}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.accent }}
        thumbColor={colors.surface}
      />
    </View>
  );
}

export function SettingsSheet({ visible, onClose }: Props) {
  const { settings, updateSettings, resetBenefitsToDefault, setHourlyRate, setDefaultHours, setExcludeWeekends } =
    useSettings();
  const [statePickerOpen, setStatePickerOpen] = useState(false);

  const insets = useSafeAreaInsets();
  const state = getStateByCode(settings.stateCode);
  const stateHasTax = state?.hasIncomeTax ?? false;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, spacing.md) },
          ]}
        >
          <View style={styles.handle} />
          <Text style={styles.title}>Settings</Text>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={styles.scroll}
          >
            <SectionTitle>Pay & schedule</SectionTitle>
            <NumericField
              fieldKey={`rate-${visible}`}
              label="Hourly wage"
              value={settings.hourlyRate}
              onChange={setHourlyRate}
              suffix="/ hr"
            />
            <NumericField
              fieldKey={`hours-${visible}`}
              label="Default hours per day"
              value={settings.defaultHoursPerDay}
              onChange={setDefaultHours}
              suffix="h"
            />
            <SwitchRow
              label="Exclude Sat & Sun"
              hint="Skip weekends on the calendar; pick individual weekdays off manually."
              value={settings.excludeWeekends}
              onValueChange={setExcludeWeekends}
            />

            <SectionTitle>Taxes (US)</SectionTitle>
            <Pressable
              style={styles.selectRow}
              onPress={() => setStatePickerOpen(true)}
            >
              <View>
                <Text style={styles.fieldLabel}>Work state</Text>
                <Text style={styles.selectValue}>
                  {state?.name ?? settings.stateCode} ({settings.stateCode})
                </Text>
                {!stateHasTax ? (
                  <Text style={styles.hint}>{NO_STATE_INCOME_TAX_NOTE}</Text>
                ) : null}
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>

            <Text style={styles.fieldLabel}>Federal filing status</Text>
            <View style={styles.segmentRow}>
              {(Object.keys(FILING_STATUS_LABELS) as FilingStatus[]).map((key) => (
                <Pressable
                  key={key}
                  style={[
                    styles.segment,
                    settings.filingStatus === key && styles.segmentActive,
                  ]}
                  onPress={() => updateSettings({ filingStatus: key })}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      settings.filingStatus === key && styles.segmentTextActive,
                    ]}
                    numberOfLines={2}
                  >
                    {key === "married" ? "Married" : key === "head" ? "HoH" : "Single"}
                  </Text>
                </Pressable>
              ))}
            </View>

            <SwitchRow
              label="Custom federal withholding %"
              hint="Off uses an estimated rate for your filing status."
              value={settings.useCustomFederalRate}
              onValueChange={(useCustomFederalRate) =>
                updateSettings({ useCustomFederalRate })
              }
            />
            {settings.useCustomFederalRate ? (
              <NumericField
                fieldKey="fed-rate"
                label="Federal withholding rate"
                value={settings.customFederalRate}
                onChange={(customFederalRate) =>
                  updateSettings({ customFederalRate: Math.min(50, Math.max(0, customFederalRate)) })
                }
                suffix="%"
              />
            ) : null}

            {stateHasTax ? (
              <>
                <SwitchRow
                  label="Custom state withholding %"
                  hint={`Off uses ~${state?.defaultWithholdingPercent}% estimate for ${state?.name}.`}
                  value={settings.useCustomStateRate}
                  onValueChange={(useCustomStateRate) =>
                    updateSettings({ useCustomStateRate })
                  }
                />
                {settings.useCustomStateRate ? (
                  <NumericField
                    fieldKey="state-rate"
                    label="State withholding rate"
                    value={settings.customStateRate}
                    onChange={(customStateRate) =>
                      updateSettings({
                        customStateRate: Math.min(15, Math.max(0, customStateRate)),
                      })
                    }
                    suffix="%"
                  />
                ) : null}
              </>
            ) : (
              <Text style={styles.infoBox}>
                State income tax is $0 for {state?.name}. Federal income tax and FICA still apply.
              </Text>
            )}

            <SwitchRow
              label="Include FICA (Social Security & Medicare)"
              hint="Employee share: 6.2% + 1.45% of gross (estimate)."
              value={settings.includeFica}
              onValueChange={(includeFica) => updateSettings({ includeFica })}
            />

            <SectionTitle>Insurance & deductions (per paycheck)</SectionTitle>
            <Text style={styles.hintBlock}>
              Fixed amounts taken each pay period. Edit below or restore defaults.
            </Text>
            <NumericField
              fieldKey="health"
              label="Health insurance"
              value={settings.healthInsurancePerPaycheck}
              onChange={(healthInsurancePerPaycheck) =>
                updateSettings({ healthInsurancePerPaycheck: Math.max(0, healthInsurancePerPaycheck) })
              }
              suffix="$"
            />
            <NumericField
              fieldKey="dental"
              label="Dental"
              value={settings.dentalInsurancePerPaycheck}
              onChange={(dentalInsurancePerPaycheck) =>
                updateSettings({ dentalInsurancePerPaycheck: Math.max(0, dentalInsurancePerPaycheck) })
              }
              suffix="$"
            />
            <NumericField
              fieldKey="vision"
              label="Vision"
              value={settings.visionInsurancePerPaycheck}
              onChange={(visionInsurancePerPaycheck) =>
                updateSettings({ visionInsurancePerPaycheck: Math.max(0, visionInsurancePerPaycheck) })
              }
              suffix="$"
            />
            <NumericField
              fieldKey="other"
              label="Other pre-tax deductions"
              hint="401(k), HSA, union dues, etc. (flat $ per paycheck)."
              value={settings.otherDeductionsPerPaycheck}
              onChange={(otherDeductionsPerPaycheck) =>
                updateSettings({ otherDeductionsPerPaycheck: Math.max(0, otherDeductionsPerPaycheck) })
              }
              suffix="$"
            />
            <Pressable style={styles.linkButton} onPress={resetBenefitsToDefault}>
              <Text style={styles.linkButtonText}>Reset insurance to defaults</Text>
            </Pressable>

            <Text style={styles.disclaimer}>
              Estimates only — not tax or legal advice. Actual withholdings depend on your W-4, employer, and pay frequency.
            </Text>
          </ScrollView>

          <Pressable style={styles.doneButton} onPress={onClose}>
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
      </View>

      <StatePicker
        visible={statePickerOpen}
        selectedCode={settings.stateCode}
        onSelect={(stateCode) => {
          const s = getStateByCode(stateCode);
          updateSettings({
            stateCode,
            useCustomStateRate: false,
            customStateRate: s?.defaultWithholdingPercent ?? 0,
          });
        }}
        onClose={() => setStatePickerOpen(false)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: "92%",
    paddingHorizontal: spacing.lg,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  scroll: {
    maxHeight: "100%",
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.primary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  field: {
    marginBottom: spacing.md,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    paddingVertical: spacing.sm + 4,
    color: colors.text,
  },
  suffix: {
    color: colors.textSecondary,
    fontWeight: "600",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  switchText: {
    flex: 1,
    paddingRight: spacing.md,
  },
  hint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: spacing.xs,
  },
  hintBlock: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 18,
  },
  selectRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  selectValue: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: colors.textSecondary,
    fontWeight: "300",
  },
  segmentRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textSecondary,
    textAlign: "center",
  },
  segmentTextActive: {
    color: colors.textOnPrimary,
  },
  infoBox: {
    fontSize: 12,
    color: colors.primaryDark,
    backgroundColor: colors.selectedLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    lineHeight: 18,
  },
  linkButton: {
    alignSelf: "flex-start",
    marginBottom: spacing.md,
  },
  linkButtonText: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 14,
  },
  disclaimer: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
    marginBottom: spacing.lg,
    marginTop: spacing.sm,
  },
  doneButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  doneText: {
    color: colors.textOnPrimary,
    fontSize: 16,
    fontWeight: "700",
  },
});