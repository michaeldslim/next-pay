import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FilingStatus, getStateByCode } from "../data/usStates";
import type { PayFrequency } from "../data/paySchedules/types";
import { AppLanguage } from "../i18n";
import { useSettings } from "../context/SettingsContext";
import { colors, radius, spacing } from "../theme";
import { estimatedYearlyGross, formatCurrency } from "../utils/pay";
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
  prefix,
  suffix,
  fieldKey,
  onFocusField,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  suffix?: string;
  fieldKey: string;
  onFocusField?: (fieldRef: React.RefObject<View | null>) => void;
}) {
  const [text, setText] = useState(String(value));
  const fieldRef = useRef<View>(null);

  return (
    <View style={styles.field} ref={fieldRef} collapsable={false}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <View style={styles.inputRow}>
        {prefix ? <Text style={styles.inputAffix}>{prefix}</Text> : null}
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
          onFocus={() => onFocusField?.(fieldRef)}
          onBlur={() => setText(String(value))}
        />
        {suffix ? <Text style={styles.inputAffix}>{suffix}</Text> : null}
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

const LANGUAGE_OPTIONS: AppLanguage[] = ["en", "ko"];

const PAY_FREQUENCY_OPTIONS: PayFrequency[] = ["semimonthly24", "biweekly26"];

const FILING_KEYS: FilingStatus[] = ["single", "married", "head"];

function filingLabelKey(key: FilingStatus): "settings.filingSingle" | "settings.filingMarried" | "settings.filingHead" {
  if (key === "married") return "settings.filingMarried";
  if (key === "head") return "settings.filingHead";
  return "settings.filingSingle";
}

function languageLabelKey(
  key: AppLanguage
): "settings.langEn" | "settings.langKo" {
  return key === "ko" ? "settings.langKo" : "settings.langEn";
}

function payFrequencyLabelKey(
  key: PayFrequency
): "settings.payFrequencyBiweekly26" | "settings.payFrequencySemimonthly24" {
  return key === "semimonthly24"
    ? "settings.payFrequencySemimonthly24"
    : "settings.payFrequencyBiweekly26";
}

function payFrequencyHintKey(
  key: PayFrequency
): "settings.payFrequencyBiweekly26Hint" | "settings.payFrequencySemimonthly24Hint" {
  return key === "semimonthly24"
    ? "settings.payFrequencySemimonthly24Hint"
    : "settings.payFrequencyBiweekly26Hint";
}

export function SettingsSheet({ visible, onClose }: Props) {
  const { t } = useTranslation();
  const { settings, updateSettings, resetBenefitsToDefault, setHourlyRate, setDefaultHours, setExcludeWeekends } =
    useSettings();
  const [statePickerOpen, setStatePickerOpen] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const scrollOffsetY = useRef(0);
  const pendingFieldRef = useRef<React.RefObject<View | null> | null>(null);

  const insets = useSafeAreaInsets();
  const state = getStateByCode(settings.stateCode);
  const stateHasTax = state?.hasIncomeTax ?? false;

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const scrollFieldIntoView = useCallback(
    (fieldRef: React.RefObject<View | null>) => {
      pendingFieldRef.current = fieldRef;
      const run = () => {
        fieldRef.current?.measureInWindow((_, y, __, height) => {
          const windowHeight = Dimensions.get("window").height;
          const kb = keyboardHeight || 300;
          const doneBar = 56 + Math.max(insets.bottom, spacing.md);
          const visibleTop = windowHeight - kb - doneBar;
          const overlap = y + height + spacing.md - visibleTop;
          if (overlap > 0) {
            scrollRef.current?.scrollTo({
              y: scrollOffsetY.current + overlap,
              animated: true,
            });
          }
        });
      };
      const delay = Platform.OS === "ios" ? 280 : 150;
      setTimeout(run, delay);
    },
    [keyboardHeight, insets.bottom]
  );

  useEffect(() => {
    if (keyboardHeight > 0 && pendingFieldRef.current) {
      scrollFieldIntoView(pendingFieldRef.current);
    }
  }, [keyboardHeight, scrollFieldIntoView]);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? spacing.sm : 0}
      >
        <Pressable style={styles.backdropTap} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, spacing.md) },
          ]}
        >
          <View style={styles.handle} />
          <Text style={styles.title}>{t("settings.title")}</Text>

          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            automaticallyAdjustKeyboardInsets
            style={styles.scroll}
            contentContainerStyle={{
              paddingBottom: keyboardHeight > 0 ? spacing.lg : spacing.sm,
            }}
            onScroll={(e) => {
              scrollOffsetY.current = e.nativeEvent.contentOffset.y;
            }}
            scrollEventThrottle={16}
          >
            <SectionTitle>{t("settings.language")}</SectionTitle>
            <View style={styles.segmentRow}>
              {LANGUAGE_OPTIONS.map((key) => (
                <Pressable
                  key={key}
                  style={[
                    styles.segment,
                    settings.appLanguage === key && styles.segmentActive,
                  ]}
                  onPress={() => updateSettings({ appLanguage: key })}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      settings.appLanguage === key && styles.segmentTextActive,
                    ]}
                    numberOfLines={2}
                  >
                    {t(languageLabelKey(key))}
                  </Text>
                </Pressable>
              ))}
            </View>

            <SectionTitle>{t("settings.sectionPay")}</SectionTitle>
            <Text style={styles.fieldLabel}>{t("settings.payFrequency")}</Text>
            <View style={styles.segmentRow}>
              {PAY_FREQUENCY_OPTIONS.map((key) => (
                <Pressable
                  key={key}
                  style={[
                    styles.segment,
                    settings.payFrequency === key && styles.segmentActive,
                  ]}
                  onPress={() => updateSettings({ payFrequency: key })}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      settings.payFrequency === key && styles.segmentTextActive,
                    ]}
                    numberOfLines={2}
                  >
                    {t(payFrequencyLabelKey(key))}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.hint}>
              {t(payFrequencyHintKey(settings.payFrequency))}
            </Text>
            <NumericField
              fieldKey={`rate-${visible}`}
              label={t("settings.hourlyWage")}
              value={settings.hourlyRate}
              onChange={setHourlyRate}
              prefix={t("common.dollar")}
              suffix={t("common.perHour")}
              onFocusField={scrollFieldIntoView}
            />
            {settings.hourlyRate > 0 ? (
              <Text style={styles.yearlyHint}>
                {t("settings.yearlyGross", {
                  amount: formatCurrency(
                    estimatedYearlyGross(
                      settings.hourlyRate,
                      settings.defaultHoursPerDay
                    )
                  ),
                  hours: Number.isInteger(settings.defaultHoursPerDay)
                    ? settings.defaultHoursPerDay
                    : settings.defaultHoursPerDay.toFixed(1),
                })}
              </Text>
            ) : null}
            <NumericField
              fieldKey={`hours-${visible}`}
              label={t("settings.defaultHours")}
              value={settings.defaultHoursPerDay}
              onChange={setDefaultHours}
              suffix={t("common.hoursShort")}
              onFocusField={scrollFieldIntoView}
            />
            <SwitchRow
              label={t("settings.excludeWeekends")}
              hint={t("settings.excludeWeekendsHint")}
              value={settings.excludeWeekends}
              onValueChange={setExcludeWeekends}
            />

            <SectionTitle>{t("settings.sectionTax")}</SectionTitle>
            <Pressable
              style={styles.selectRow}
              onPress={() => setStatePickerOpen(true)}
            >
              <View>
                <Text style={styles.fieldLabel}>{t("settings.workState")}</Text>
                <Text style={styles.selectValue}>
                  {state?.name ?? settings.stateCode} ({settings.stateCode})
                </Text>
                {!stateHasTax ? (
                  <Text style={styles.hint}>{t("settings.noStateTaxNote")}</Text>
                ) : null}
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>

            <Text style={styles.fieldLabel}>{t("settings.filingStatus")}</Text>
            <View style={styles.segmentRow}>
              {FILING_KEYS.map((key) => (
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
                    {t(filingLabelKey(key))}
                  </Text>
                </Pressable>
              ))}
            </View>

            <SwitchRow
              label={t("settings.customFederal")}
              hint={t("settings.customFederalHint")}
              value={settings.useCustomFederalRate}
              onValueChange={(useCustomFederalRate) =>
                updateSettings({ useCustomFederalRate })
              }
            />
            {settings.useCustomFederalRate ? (
              <NumericField
                fieldKey="fed-rate"
                label={t("settings.federalRate")}
                value={settings.customFederalRate}
                onChange={(customFederalRate) =>
                  updateSettings({ customFederalRate: Math.min(50, Math.max(0, customFederalRate)) })
                }
                suffix={t("common.percent")}
                onFocusField={scrollFieldIntoView}
              />
            ) : null}

            {stateHasTax ? (
              <>
                <SwitchRow
                  label={t("settings.customState")}
                  hint={t("settings.customStateHint", {
                    rate: state?.defaultWithholdingPercent,
                    state: state?.name,
                  })}
                  value={settings.useCustomStateRate}
                  onValueChange={(useCustomStateRate) =>
                    updateSettings({ useCustomStateRate })
                  }
                />
                {settings.useCustomStateRate ? (
                  <NumericField
                    fieldKey="state-rate"
                    label={t("settings.stateRate")}
                    value={settings.customStateRate}
                    onChange={(customStateRate) =>
                      updateSettings({
                        customStateRate: Math.min(15, Math.max(0, customStateRate)),
                      })
                    }
                    suffix={t("common.percent")}
                    onFocusField={scrollFieldIntoView}
                  />
                ) : null}
              </>
            ) : (
              <Text style={styles.infoBox}>
                {t("settings.stateZeroNote", { state: state?.name })}
              </Text>
            )}

            <SwitchRow
              label={t("settings.includeFica")}
              hint={t("settings.includeFicaHint")}
              value={settings.includeFica}
              onValueChange={(includeFica) => updateSettings({ includeFica })}
            />

            <SectionTitle>{t("settings.sectionInsurance")}</SectionTitle>
            <Text style={styles.hintBlock}>{t("settings.insuranceHint")}</Text>
            <NumericField
              fieldKey="health"
              label={t("settings.health")}
              value={settings.healthInsurancePerPaycheck}
              onChange={(healthInsurancePerPaycheck) =>
                updateSettings({ healthInsurancePerPaycheck: Math.max(0, healthInsurancePerPaycheck) })
              }
              prefix={t("common.dollar")}
              onFocusField={scrollFieldIntoView}
            />
            <NumericField
              fieldKey="dental"
              label={t("settings.dental")}
              value={settings.dentalInsurancePerPaycheck}
              onChange={(dentalInsurancePerPaycheck) =>
                updateSettings({ dentalInsurancePerPaycheck: Math.max(0, dentalInsurancePerPaycheck) })
              }
              prefix={t("common.dollar")}
              onFocusField={scrollFieldIntoView}
            />
            <NumericField
              fieldKey="vision"
              label={t("settings.vision")}
              value={settings.visionInsurancePerPaycheck}
              onChange={(visionInsurancePerPaycheck) =>
                updateSettings({ visionInsurancePerPaycheck: Math.max(0, visionInsurancePerPaycheck) })
              }
              prefix={t("common.dollar")}
              onFocusField={scrollFieldIntoView}
            />
            <NumericField
              fieldKey="other"
              label={t("settings.otherDeductions")}
              hint={t("settings.otherDeductionsHint")}
              value={settings.otherDeductionsPerPaycheck}
              onChange={(otherDeductionsPerPaycheck) =>
                updateSettings({ otherDeductionsPerPaycheck: Math.max(0, otherDeductionsPerPaycheck) })
              }
              prefix={t("common.dollar")}
              onFocusField={scrollFieldIntoView}
            />
            <Pressable style={styles.linkButton} onPress={resetBenefitsToDefault}>
              <Text style={styles.linkButtonText}>{t("settings.resetBenefits")}</Text>
            </Pressable>

            <Text style={styles.disclaimer}>{t("settings.disclaimer")}</Text>
          </ScrollView>

          <Pressable style={styles.doneButton} onPress={onClose}>
            <Text style={styles.doneText}>{t("common.done")}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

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
    justifyContent: "flex-end",
  },
  backdropTap: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: "90%",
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
    flexGrow: 0,
    flexShrink: 1,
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
    gap: spacing.xs,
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
    minWidth: 0,
  },
  inputAffix: {
    color: colors.textSecondary,
    fontWeight: "600",
    fontSize: 18,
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
  yearlyHint: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primaryDark,
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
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