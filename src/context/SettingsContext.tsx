import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_BENEFITS,
  DEFAULT_STATE_CODE,
  FilingStatus,
} from "../data/usStates";
import type { PayFrequency } from "../data/paySchedules/types";
import { AppLanguage, applyAppLanguage, resolveDeviceLanguage } from "../i18n";

const STORAGE_KEY = "@next-pay/settings";
const SETTINGS_VERSION = 5;

export type Settings = {
  hourlyRate: number;
  defaultHoursPerDay: number;
  excludeWeekends: boolean;
  stateCode: string;
  filingStatus: FilingStatus;
  useCustomFederalRate: boolean;
  customFederalRate: number;
  useCustomStateRate: boolean;
  customStateRate: number;
  includeFica: boolean;
  healthInsurancePerPaycheck: number;
  dentalInsurancePerPaycheck: number;
  visionInsurancePerPaycheck: number;
  otherDeductionsPerPaycheck: number;
  appLanguage: AppLanguage;
  /** Bi-weekly (26) vs semi-monthly (24 on the 15th and last day of month). */
  payFrequency: PayFrequency;
};

export const DEFAULT_SETTINGS: Settings = {
  hourlyRate: 18,
  defaultHoursPerDay: 8,
  excludeWeekends: true,
  stateCode: DEFAULT_STATE_CODE,
  filingStatus: "single",
  useCustomFederalRate: false,
  customFederalRate: 12,
  useCustomStateRate: false,
  customStateRate: 0,
  includeFica: true,
  healthInsurancePerPaycheck: DEFAULT_BENEFITS.health,
  dentalInsurancePerPaycheck: DEFAULT_BENEFITS.dental,
  visionInsurancePerPaycheck: DEFAULT_BENEFITS.vision,
  otherDeductionsPerPaycheck: 0,
  appLanguage: resolveDeviceLanguage(),
  payFrequency: "semimonthly24",
};

type SettingsContextValue = {
  settings: Settings;
  loaded: boolean;
  updateSettings: (patch: Partial<Settings>) => void;
  resetBenefitsToDefault: () => void;
  setHourlyRate: (rate: number) => void;
  setDefaultHours: (hours: number) => void;
  setExcludeWeekends: (value: boolean) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

function migrate(parsed: Record<string, unknown>): Settings {
  const merged = { ...DEFAULT_SETTINGS, ...parsed } as Settings;
  if (parsed._version === SETTINGS_VERSION) {
    return merged;
  }
  if (typeof parsed.hourlyRate === "number" && parsed.hourlyRate > 500) {
    merged.hourlyRate = DEFAULT_SETTINGS.hourlyRate;
  }
  if (merged.appLanguage !== "en" && merged.appLanguage !== "ko") {
    merged.appLanguage = resolveDeviceLanguage();
  }
  if (merged.payFrequency !== "biweekly26" && merged.payFrequency !== "semimonthly24") {
    merged.payFrequency = DEFAULT_SETTINGS.payFrequency;
  }
  return merged;
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Record<string, unknown>;
          const next = migrate(parsed);
          setSettings(next);
          applyAppLanguage(next.appLanguage);
        }
      })
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) {
      applyAppLanguage(settings.appLanguage);
    }
  }, [loaded, settings.appLanguage]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (patch.appLanguage) {
        applyAppLanguage(next.appLanguage);
      }
      void AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...next, _version: SETTINGS_VERSION })
      );
      return next;
    });
  }, []);

  const resetBenefitsToDefault = useCallback(() => {
    updateSettings({
      healthInsurancePerPaycheck: DEFAULT_BENEFITS.health,
      dentalInsurancePerPaycheck: DEFAULT_BENEFITS.dental,
      visionInsurancePerPaycheck: DEFAULT_BENEFITS.vision,
    });
  }, [updateSettings]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      loaded,
      updateSettings,
      resetBenefitsToDefault,
      setHourlyRate: (hourlyRate) =>
        updateSettings({ hourlyRate: Math.max(0, hourlyRate) }),
      setDefaultHours: (defaultHoursPerDay) =>
        updateSettings({
          defaultHoursPerDay: Math.min(24, Math.max(0, defaultHoursPerDay)),
        }),
      setExcludeWeekends: (excludeWeekends) => updateSettings({ excludeWeekends }),
    }),
    [settings, loaded, updateSettings, resetBenefitsToDefault]
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}