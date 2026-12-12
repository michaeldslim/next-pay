import { parseDateKey, toDateKey } from "../../utils/pay";
import type { PayPeriod, PaySchedule } from "./types";

/** Work-period lengths (days) for each paycheck row, derived from the 2026 schedule. */
const PERIOD_LENGTHS = [21, 14, 14, 14, 14, 14, 14, 21, 14, 14, 14, 14, 21, 14, 14, 14, 14, 14, 14, 21, 14, 14, 14, 14] as const;

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function toFriday(date: Date): Date {
  const d = new Date(date);
  if (d.getDay() === 6) d.setDate(d.getDate() - 1);
  if (d.getDay() === 0) d.setDate(d.getDate() - 2);
  return d;
}

function lastDayOfMonth(year: number, monthIndex: number): Date {
  return new Date(year, monthIndex + 1, 0);
}

function businessOnOrBefore(date: Date): Date {
  let d = new Date(date);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d = addDays(d, -1);
  }
  return d;
}

function firstPeriodStart(year: number): Date {
  if (year === 2026) {
    return parseDateKey("2025-12-15");
  }
  return parseDateKey(`${year - 1}-12-14`);
}

function payDateFromPeriod(periodStart: Date, periodEnd: Date, isFirstRow: boolean): Date {
  const len =
    Math.round((periodEnd.getTime() - periodStart.getTime()) / 86400000) + 1;
  const lag = isFirstRow && len >= 21 ? 11 : 12;
  let pay = toFriday(addDays(periodEnd, lag));

  if (pay.getDate() <= 2) {
    const prevEom = businessOnOrBefore(
      lastDayOfMonth(pay.getFullYear(), pay.getMonth() - 1)
    );
    if ((pay.getTime() - prevEom.getTime()) / 86400000 <= 2) {
      pay = prevEom;
    }
  }

  const fifteenth = businessOnOrBefore(
    new Date(pay.getFullYear(), pay.getMonth(), 15)
  );
  const diff15 = (fifteenth.getTime() - pay.getTime()) / 86400000;
  if (diff15 >= 0 && diff15 <= 7) pay = fifteenth;
  if (diff15 < 0 && diff15 >= -2) pay = fifteenth;

  const eom = lastDayOfMonth(pay.getFullYear(), pay.getMonth());
  if (eom.getDay() !== 0 && eom.getDay() !== 6) {
    const diffEom = eom.getDate() - pay.getDate();
    if (diffEom >= 0 && diffEom <= 7) pay = eom;
  }

  if (periodEnd.getMonth() === 11 && periodEnd.getDate() <= 20) {
    pay = businessOnOrBefore(new Date(periodEnd.getFullYear(), 11, 31));
  }

  return pay;
}

/**
 * Build a bi-weekly pay schedule for a calendar year using the same period pattern
 * and pay-date rules as the transcribed 2026 table (Mon–Sun work blocks).
 */
export function generateBiweeklyYear(year: number): PaySchedule {
  let periodStart = firstPeriodStart(year);
  const rows: PayPeriod[] = [];

  PERIOD_LENGTHS.forEach((length, index) => {
    const periodEnd = addDays(periodStart, length - 1);
    const payDate = payDateFromPeriod(periodStart, periodEnd, index === 0);
    rows.push({
      payDate: toDateKey(payDate),
      periodStart: toDateKey(periodStart),
      periodEnd: toDateKey(periodEnd),
    });
    periodStart = addDays(periodEnd, 1);
  });

  return {
    id: `biweekly-${year}`,
    label: `Bi-weekly payroll ${year}`,
    year,
    periods: rows,
  };
}