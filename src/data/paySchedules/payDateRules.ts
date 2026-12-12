import { parseDateKey, toDateKey } from "../../utils/pay";

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function toFriday(date: Date): Date {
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

/** Pay-date rules from the transcribed 2026 employer table (24-pay rows). */
export function payDateForPayroll24Row(
  periodStart: Date,
  periodEnd: Date,
  isFirstRow: boolean
): Date {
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

/** Every-two-weeks pay: work period ends → ~12 days → Friday. */
export function payDateForBiweekly26(periodEnd: Date): Date {
  return toFriday(addDays(periodEnd, 12));
}

export function mondayWeek(startMonday: Date): { start: string; end: string } {
  const end = addDays(startMonday, 6);
  return { start: toDateKey(startMonday), end: toDateKey(end) };
}