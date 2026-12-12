import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { payPeriodWorkDayKeys } from "../data/paySchedules/payPeriodDays";
import type { PayPeriod } from "../data/paySchedules/types";
import { eachDayInRange, parseDateKey, toDateKey } from "../utils/pay";

export type ApplyPayPeriodMode = "replace" | "merge";

const STORAGE_KEY = "@next-pay/work-days";

export type WorkDaysState = {
  selectedDays: string[];
  hoursByDay: Record<string, number>;
  rangeAnchor: string | null;
};

const DEFAULT_STATE: WorkDaysState = {
  selectedDays: [],
  hoursByDay: {},
  rangeAnchor: null,
};

type WorkDaysContextValue = WorkDaysState & {
  loaded: boolean;
  toggleDay: (dateKey: string, excludeWeekends: boolean) => void;
  rangeDayPress: (dateKey: string, excludeWeekends: boolean) => void;
  setDayHours: (dateKey: string, hours: number) => void;
  clearSelection: () => void;
  cancelRange: () => void;
  /** YYYY-MM — calendar should open this month after applying a pay period. */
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

function persistWorkDays(selectedDays: string[], hoursByDay: Record<string, number>) {
  void AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ selectedDays, hoursByDay })
  );
}

export function WorkDaysProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WorkDaysState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const [calendarJumpToMonth, setCalendarJumpToMonth] = useState<string | null>(
    null
  );

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as {
            selectedDays?: string[];
            hoursByDay?: Record<string, number>;
          };
          setState({
            selectedDays: parsed.selectedDays ?? [],
            hoursByDay: parsed.hoursByDay ?? {},
            rangeAnchor: null,
          });
        }
      })
      .finally(() => setLoaded(true));
  }, []);

  const toggleDay = useCallback((dateKey: string, excludeWeekends: boolean) => {
    if (excludeWeekends && isWeekendKey(dateKey)) return;

    setState((prev) => {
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
      persistWorkDays(selectedDays, hoursByDay);
      return { ...prev, selectedDays, hoursByDay, rangeAnchor: null };
    });
  }, []);

  const rangeDayPress = useCallback((dateKey: string, excludeWeekends: boolean) => {
    if (excludeWeekends && isWeekendKey(dateKey)) return;

    setState((prev) => {
      if (prev.rangeAnchor === null) {
        return { ...prev, rangeAnchor: dateKey };
      }

      if (prev.rangeAnchor === dateKey) {
        const set = new Set(prev.selectedDays);
        if (set.has(dateKey)) {
          set.delete(dateKey);
          const hoursByDay = { ...prev.hoursByDay };
          delete hoursByDay[dateKey];
          const selectedDays = sortKeys([...set]);
          persistWorkDays(selectedDays, hoursByDay);
          return { selectedDays, hoursByDay, rangeAnchor: null };
        }
        set.add(dateKey);
        const selectedDays = sortKeys([...set]);
        persistWorkDays(selectedDays, prev.hoursByDay);
        return { ...prev, selectedDays, rangeAnchor: null };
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
      persistWorkDays(selectedDays, prev.hoursByDay);
      return { ...prev, selectedDays, rangeAnchor: null };
    });
  }, []);

  const setDayHours = useCallback((dateKey: string, hours: number) => {
    setState((prev) => {
      if (!prev.selectedDays.includes(dateKey)) return prev;
      const hoursByDay = {
        ...prev.hoursByDay,
        [dateKey]: Math.min(24, Math.max(0, hours)),
      };
      persistWorkDays(prev.selectedDays, hoursByDay);
      return { ...prev, hoursByDay };
    });
  }, []);

  const clearSelection = useCallback(() => {
    setState(DEFAULT_STATE);
    persistWorkDays([], {});
  }, []);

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
      const keys = payPeriodWorkDayKeys(period, options.excludeWeekends);

      setState((prev) => {
        const set =
          options.mode === "replace"
            ? new Set<string>()
            : new Set(prev.selectedDays);
        let hoursByDay =
          options.mode === "replace" ? {} : { ...prev.hoursByDay };

        for (const k of keys) {
          set.add(k);
          if (hoursByDay[k] === undefined) {
            hoursByDay = {
              ...hoursByDay,
              [k]: Math.min(24, Math.max(0, options.defaultHours)),
            };
          }
        }

        const selectedDays = sortKeys([...set]);
        persistWorkDays(selectedDays, hoursByDay);
        return { ...prev, selectedDays, hoursByDay, rangeAnchor: null };
      });

      setCalendarJumpToMonth(period.periodStart.slice(0, 7));
    },
    []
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