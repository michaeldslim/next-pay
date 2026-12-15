import type { Settings } from "../context/SettingsContext";
import type {
  PaydayLedgerDeductions,
  PaydayLedgerEntry,
} from "../data/paydayLedger/types";
import { calculatePayBreakdown, type PayBreakdown } from "./deductions";
import { calculateTotalPay } from "./pay";

export function deductionsFromBreakdown(
  b: PayBreakdown
): PaydayLedgerDeductions {
  return {
    federalTax: b.federalTax,
    stateTax: b.stateTax,
    ficaTotal: b.ficaTotal,
    insuranceTotal: b.insuranceTotal,
    otherDeductions: b.otherDeductions,
    totalDeductions: b.totalDeductions,
    federalRateUsed: b.federalRateUsed,
    stateRateUsed: b.stateRateUsed,
    stateHasIncomeTax: b.stateHasIncomeTax,
  };
}

export type BuildPaydayLedgerOptions = {
  periodStart?: string;
  periodEnd?: string;
  /** Preserve when recomputing or re-applying same pay date */
  createdAt?: string;
};

function preserveLedgerMeta(
  entry: PaydayLedgerEntry,
  prior?: PaydayLedgerEntry | null
): PaydayLedgerEntry {
  if (!prior) return entry;
  return {
    ...entry,
    createdAt: prior.createdAt ?? entry.createdAt,
    periodStart: entry.periodStart ?? prior.periodStart,
    periodEnd: entry.periodEnd ?? prior.periodEnd,
  };
}

export function buildPaydayLedgerEntry(
  payDate: string,
  workDayKeys: string[],
  hoursByDay: Record<string, number>,
  settings: Settings,
  options?: BuildPaydayLedgerOptions,
  prior?: PaydayLedgerEntry | null
): PaydayLedgerEntry {
  const gross = calculateTotalPay(
    workDayKeys,
    hoursByDay,
    settings.defaultHoursPerDay,
    settings.hourlyRate
  );
  const breakdown = calculatePayBreakdown(gross, settings);
  let totalHours = 0;
  for (const key of workDayKeys) {
    totalHours += hoursByDay[key] ?? settings.defaultHoursPerDay;
  }
  const now = new Date().toISOString();
  const entry: PaydayLedgerEntry = {
    payDate,
    periodStart: options?.periodStart,
    periodEnd: options?.periodEnd,
    gross: breakdown.gross,
    net: breakdown.net,
    totalHours,
    workDayCount: workDayKeys.length,
    workDayKeys: [...workDayKeys].sort(),
    hourlyRate: settings.hourlyRate,
    stateCode: settings.stateCode,
    deductions: deductionsFromBreakdown(breakdown),
    createdAt: options?.createdAt ?? prior?.createdAt ?? now,
    updatedAt: now,
  };
  return preserveLedgerMeta(entry, prior);
}

/** Recompute one ledger row from current hours (still-selected days only). */
export function recomputeLedgerEntry(
  entry: PaydayLedgerEntry,
  selectedDays: string[],
  hoursByDay: Record<string, number>,
  settings: Settings
): PaydayLedgerEntry | null {
  if (!entry.workDayKeys?.length) {
    return entry;
  }
  const selected = new Set(selectedDays);
  const keys = entry.workDayKeys.filter((k) => selected.has(k));
  if (keys.length === 0) return null;
  return buildPaydayLedgerEntry(
    entry.payDate,
    keys,
    hoursByDay,
    settings,
    {
      periodStart: entry.periodStart,
      periodEnd: entry.periodEnd,
      createdAt: entry.createdAt,
    },
    entry
  );
}

/** Show deduction lines for older rows saved before we stored a breakdown. */
export function ledgerDeductionsForEntry(
  entry: PaydayLedgerEntry,
  settings: Settings
): { deductions: PaydayLedgerDeductions; stateCode: string } {
  if (entry.deductions) {
    return {
      deductions: entry.deductions,
      stateCode: entry.stateCode ?? settings.stateCode,
    };
  }
  const breakdown = calculatePayBreakdown(entry.gross, settings);
  return {
    deductions: deductionsFromBreakdown(breakdown),
    stateCode: entry.stateCode ?? settings.stateCode,
  };
}