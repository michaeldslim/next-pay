import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, type AppStateStatus } from "react-native";
import { usePaydayLedger } from "./PaydayLedgerContext";
import { useSettings } from "./SettingsContext";
import { payPeriodWorkDayKeys } from "../data/paySchedules/payPeriodDays";
import type { PayPeriod } from "../data/paySchedules/types";
import { buildPaydayLedgerEntry } from "../utils/paydaySnapshot";
import { eachDayInRange, parseDateKey, toDateKey } from "../utils/pay";

export type ApplyPayPeriodMode = "replace" | "merge";

const STORAGE_KEY = "@next-pay/work-days";
const STORAGE_VERSION = 1;

export type WorkDaysState = {
  selectedDays: string[];
  hoursByDay: Record<string, number>;
  rangeAnchor: string | null;
  /** Set when days are applied from the pay schedule sheet. */
  payPeriodPayDate: string | null;
};

const DEFAULT_STATE: WorkDaysState = {
  selectedDays: [],
  hoursByDay: {},
  rangeAnchor: null,
  payPeriodPayDate: null,
};

type WorkDaysContextValue = WorkDaysState & {
  loaded: boolean;
  toggleDay: (dateKey: string, excludeWeekends: boolean) => void;
  rangeDayPress: (dateKey: string, excludeWeekends: boolean) => void;
  setDayHours: (dateKey: string, hours: number) => void;
  clearSelection: () => void;
  cancelRange: () => void;
  calendarJumpToMonth: string | null;
  applyPayPeriod: (
    period: PayPeriod,
    options: {
      mode: ApplyPayPeriodMode;
      defaultHours: number;
      excludeWeekends: boolean;
    }
  ) => void;
};

const WorkDaysContext = createContext<WorkDaysContextValue | null>(null);

function sortKeys(keys: string[]): string[] {
  return [...keys].sort();
}

function isWeekendKey(key: string): boolean {
  const day = parseDateKey(key).getDay();
  return day === 0 || day === 6;
}

function normalizeStored(
  selectedDays: string[],
  hoursByDay: Record<string, number>
): Pick<WorkDaysState, "selectedDays" | "hoursByDay"> {
  const set = new Set(selectedDays);
  for (const key of Object.keys(hoursByDay)) {
    set.add(key);
  }
  const normalizedDays = sortKeys([...set]);
  const normalizedHours: Record<string, number> = {};
  for (const key of normalizedDays) {
    const h = hoursByDay[key];
    if (typeof h === "number" && !Number.isNaN(h)) {
      normalizedHours[key] = Math.min(24, Math.max(0, h));
    }
  }
  return { selectedDays: normalizedDays, hoursByDay: normalizedHours };
}

export function WorkDaysProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const { upsertEntry, reconcileFromWorkDays } = usePaydayLedger();
  const [state, setState] = useState<WorkDaysState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const [calendarJumpToMonth, setCalendarJumpToMonth] = useState<string | null>(
    null
  );
  const stateRef = useRef(state);
  stateRef.current = state;

  const persistWorkDays = useCallback(
    (
      selectedDays: string[],
      hoursByDay: Record<string, number>,
      payPeriodPayDate: string | null
    ) => {
      if (!loaded) return;
      if (selectedDays.length === 0) {
        void AsyncStorage.removeItem(STORAGE_KEY);
        return;
      }
      const payload = {
        _version: STORAGE_VERSION,
        selectedDays,
        hoursByDay,
        payPeriodPayDate,
      };
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    },
    [loaded]
  );

  const deferLedgerReconcile = useCallback(
    (
      selectedDays: string[],
      hoursByDay: Record<string, number>,
      touchedDayKey?: string
    ) => {
      queueMicrotask(() => {
        reconcileFromWorkDays(
          selectedDays,
          hoursByDay,
          settings,
          touchedDayKey
        );
      });
    },
    [reconcileFromWorkDays, settings]
  );

  const flushPersist = useCallback(async () => {
    if (!loaded) return;
    const { selectedDays, hoursByDay, payPeriodPayDate } = stateRef.current;
    if (selectedDays.length === 0) return;
    const payload = {
      _version: STORAGE_VERSION,
      selectedDays,
      hoursByDay,
      payPeriodPayDate,
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [loaded]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!active) return;
        if (!raw) return;
        const parsed = JSON.parse(raw) as {
          selectedDays?: string[];
          hoursByDay?: Record<string, number>;
          payPeriodPayDate?: string | null;
        };
        const normalized = normalizeStored(
          parsed.selectedDays ?? [],
          parsed.hoursByDay ?? {}
        );
        const payPeriodPayDate =
          typeof parsed.payPeriodPayDate === "string"
            ? parsed.payPeriodPayDate
            : null;
        setState((prev) => ({
          ...prev,
          selectedDays: normalized.selectedDays,
          hoursByDay: normalized.hoursByDay,
          payPeriodPayDate,
          rangeAnchor: null,
        }));
      } catch {
        // keep defaults; do not overwrite storage on a later empty flush
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onAppState = (next: AppStateStatus) => {
      if (next === "background") {
        void flushPersist();
      }
    };
    const sub = AppState.addEventListener("change", onAppState);
    return () => sub.remove();
  }, [flushPersist]);

  const toggleDay = useCallback(
    (dateKey: string, excludeWeekends: boolean) => {
      if (!loaded) return;
      if (excludeWeekends && isWeekendKey(dateKey)) return;

      const prev = stateRef.current;
      const set = new Set(prev.selectedDays);
      let hoursByDay = prev.hoursByDay;
      if (set.has(dateKey)) {
        set.delete(dateKey);
        hoursByDay = { ...prev.hoursByDay };
        delete hoursByDay[dateKey];
      } else {
        set.add(dateKey);
      }
      const selectedDays = sortKeys([...set]);
      const next: WorkDaysState = {
        ...prev,
        selectedDays,
        hoursByDay,
        rangeAnchor: null,
      };
      setState(next);
      persistWorkDays(selectedDays, hoursByDay, prev.payPeriodPayDate);
      deferLedgerReconcile(selectedDays, hoursByDay, dateKey);
    },
    [loaded, persistWorkDays, deferLedgerReconcile]
  );

  const rangeDayPress = useCallback(
    (dateKey: string, excludeWeekends: boolean) => {
      if (!loaded) return;
      if (excludeWeekends && isWeekendKey(dateKey)) return;

      const prev = stateRef.current;
      if (prev.rangeAnchor === null) {
        setState({ ...prev, rangeAnchor: dateKey });
        return;
      }

      if (prev.rangeAnchor === dateKey) {
        const set = new Set(prev.selectedDays);
        if (set.has(dateKey)) {
          set.delete(dateKey);
          const hoursByDay = { ...prev.hoursByDay };
          delete hoursByDay[dateKey];
          const selectedDays = sortKeys([...set]);
          setState({
            ...prev,
            selectedDays,
            hoursByDay,
            rangeAnchor: null,
          });
          persistWorkDays(selectedDays, hoursByDay, prev.payPeriodPayDate);
          deferLedgerReconcile(selectedDays, hoursByDay, dateKey);
          return;
        }
        set.add(dateKey);
        const selectedDays = sortKeys([...set]);
        setState({ ...prev, selectedDays, rangeAnchor: null });
        persistWorkDays(selectedDays, prev.hoursByDay, prev.payPeriodPayDate);
        deferLedgerReconcile(selectedDays, prev.hoursByDay, dateKey);
        return;
      }

      const keys = eachDayInRange(
        parseDateKey(prev.rangeAnchor),
        parseDateKey(dateKey)
      )
        .map((d) => toDateKey(d))
        .filter((k) => !(excludeWeekends && isWeekendKey(k)));

      const set = new Set(prev.selectedDays);
      for (const k of keys) set.add(k);
      const selectedDays = sortKeys([...set]);
      setState({ ...prev, selectedDays, rangeAnchor: null });
      persistWorkDays(selectedDays, prev.hoursByDay, prev.payPeriodPayDate);
      deferLedgerReconcile(selectedDays, prev.hoursByDay);
    },
    [loaded, persistWorkDays, deferLedgerReconcile]
  );

  const setDayHours = useCallback(
    (dateKey: string, hours: number) => {
      if (!loaded) return;
      const prev = stateRef.current;
      if (!prev.selectedDays.includes(dateKey)) return;
      const hoursByDay = {
        ...prev.hoursByDay,
        [dateKey]: Math.min(24, Math.max(0, hours)),
      };
      setState({ ...prev, hoursByDay });
      persistWorkDays(prev.selectedDays, hoursByDay, prev.payPeriodPayDate);
      deferLedgerReconcile(prev.selectedDays, hoursByDay, dateKey);
    },
    [loaded, persistWorkDays, deferLedgerReconcile]
  );

  const clearSelection = useCallback(() => {
    if (!loaded) return;
    setState(DEFAULT_STATE);
    void AsyncStorage.removeItem(STORAGE_KEY);
  }, [loaded]);

  const cancelRange = useCallback(() => {
    setState((prev) => ({ ...prev, rangeAnchor: null }));
  }, []);

  const applyPayPeriod = useCallback(
    (
      period: PayPeriod,
      options: {
        mode: ApplyPayPeriodMode;
        defaultHours: number;
        excludeWeekends: boolean;
      }
    ) => {
      if (!loaded) return;
      const periodKeys = payPeriodWorkDayKeys(period, options.excludeWeekends);
      const prev = stateRef.current;
      const set =
        options.mode === "replace"
          ? new Set<string>()
          : new Set(prev.selectedDays);
      let hoursByDay =
        options.mode === "replace" ? {} : { ...prev.hoursByDay };

      for (const k of periodKeys) {
        set.add(k);
        if (hoursByDay[k] === undefined) {
          hoursByDay = {
            ...hoursByDay,
            [k]: Math.min(24, Math.max(0, options.defaultHours)),
          };
        }
      }

      const selectedDays = sortKeys([...set]);
      const payPeriodPayDate = period.payDate;

      const ledgerEntry = buildPaydayLedgerEntry(
        payPeriodPayDate,
        periodKeys,
        hoursByDay,
        settings,
        {
          periodStart: period.periodStart,
          periodEnd: period.periodEnd,
        }
      );
      queueMicrotask(() => upsertEntry(ledgerEntry));

      setState({
        ...prev,
        selectedDays,
        hoursByDay,
        payPeriodPayDate,
        rangeAnchor: null,
      });
      persistWorkDays(selectedDays, hoursByDay, payPeriodPayDate);
      setCalendarJumpToMonth(period.periodStart.slice(0, 7));
    },
    [loaded, persistWorkDays, settings, upsertEntry]
  );

  const value = useMemo<WorkDaysContextValue>(
    () => ({
      ...state,
      loaded,
      toggleDay,
      rangeDayPress,
      setDayHours,
      clearSelection,
      cancelRange,
      calendarJumpToMonth,
      applyPayPeriod,
    }),
    [
      state,
      loaded,
      toggleDay,
      rangeDayPress,
      setDayHours,
      clearSelection,
      cancelRange,
      calendarJumpToMonth,
      applyPayPeriod,
    ]
  );

  return (
    <WorkDaysContext.Provider value={value}>{children}</WorkDaysContext.Provider>
  );
}

export function useWorkDays() {
  const ctx = useContext(WorkDaysContext);
  if (!ctx) throw new Error("useWorkDays must be used within WorkDaysProvider");
  return ctx;
}