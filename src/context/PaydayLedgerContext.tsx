import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Settings } from "./SettingsContext";
import type { PaydayLedgerEntry } from "../data/paydayLedger/types";
import { recomputeLedgerEntry } from "../utils/paydaySnapshot";

const STORAGE_KEY = "@next-pay/payday-ledger";
const STORAGE_VERSION = 1;

type PaydayLedgerContextValue = {
  loaded: boolean;
  entries: PaydayLedgerEntry[];
  upsertEntry: (entry: PaydayLedgerEntry) => void;
  removeEntry: (payDate: string) => void;
  /** Refresh saved estimates when work hours or selection changes. */
  reconcileFromWorkDays: (
    selectedDays: string[],
    hoursByDay: Record<string, number>,
    settings: Settings,
    touchedDayKey?: string
  ) => void;
};

const PaydayLedgerContext = createContext<PaydayLedgerContextValue | null>(
  null
);

function sortByPayDateDesc(entries: PaydayLedgerEntry[]): PaydayLedgerEntry[] {
  return [...entries].sort((a, b) => b.payDate.localeCompare(a.payDate));
}

export function PaydayLedgerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [entries, setEntries] = useState<PaydayLedgerEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!active) return;
        if (!raw) return;
        const parsed = JSON.parse(raw) as {
          entries?: PaydayLedgerEntry[];
        };
        if (Array.isArray(parsed.entries)) {
          setEntries(sortByPayDateDesc(parsed.entries));
        }
      } catch {
        /* keep empty */
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((next: PaydayLedgerEntry[]) => {
    if (next.length === 0) {
      void AsyncStorage.removeItem(STORAGE_KEY);
      return;
    }
    void AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ _version: STORAGE_VERSION, entries: next })
    );
  }, []);

  const upsertEntry = useCallback(
    (entry: PaydayLedgerEntry) => {
      setEntries((prev) => {
        const existing = prev.find((e) => e.payDate === entry.payDate);
        const merged: PaydayLedgerEntry = existing
          ? {
              ...entry,
              createdAt: existing.createdAt ?? entry.createdAt,
              periodStart: entry.periodStart ?? existing.periodStart,
              periodEnd: entry.periodEnd ?? existing.periodEnd,
            }
          : entry;
        const rest = prev.filter((e) => e.payDate !== entry.payDate);
        const next = sortByPayDateDesc([merged, ...rest]);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const removeEntry = useCallback(
    (payDate: string) => {
      setEntries((prev) => {
        const next = prev.filter((e) => e.payDate !== payDate);
        if (next.length === prev.length) return prev;
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const reconcileFromWorkDays = useCallback(
    (
      selectedDays: string[],
      hoursByDay: Record<string, number>,
      settings: Settings,
      touchedDayKey?: string
    ) => {
      setEntries((prev) => {
        if (prev.length === 0) return prev;
        const next: PaydayLedgerEntry[] = [];
        for (const entry of prev) {
          if (
            touchedDayKey &&
            entry.workDayKeys?.length &&
            !entry.workDayKeys.includes(touchedDayKey)
          ) {
            next.push(entry);
            continue;
          }
          const recomputed = recomputeLedgerEntry(
            entry,
            selectedDays,
            hoursByDay,
            settings
          );
          if (recomputed) next.push(recomputed);
        }
        const sorted = sortByPayDateDesc(next);
        persist(sorted);
        return sorted;
      });
    },
    [persist]
  );

  const value = useMemo(
    () => ({ loaded, entries, upsertEntry, removeEntry, reconcileFromWorkDays }),
    [loaded, entries, upsertEntry, removeEntry, reconcileFromWorkDays]
  );

  return (
    <PaydayLedgerContext.Provider value={value}>
      {children}
    </PaydayLedgerContext.Provider>
  );
}

export function usePaydayLedger() {
  const ctx = useContext(PaydayLedgerContext);
  if (!ctx) {
    throw new Error(
      "usePaydayLedger must be used within PaydayLedgerProvider"
    );
  }
  return ctx;
}