import type { PayPeriod } from "./types";

/** Paycheck date is before today (work may have ended earlier; pay still “current”). */
export function isPayPeriodPast(period: PayPeriod, todayKey: string): boolean {
  return period.payDate < todayKey;
}

/** Row to show for “this pay term” — in-progress, else next relevant, else last. */
export function findCurrentPayPeriodIndex(
  periods: PayPeriod[],
  todayKey: string
): number {
  if (periods.length === 0) return -1;

  const inProgress = periods.findIndex(
    (p) => p.periodStart <= todayKey && todayKey <= p.periodEnd
  );
  if (inProgress >= 0) return inProgress;

  const awaitingPay = periods.findIndex((p) => p.payDate >= todayKey);
  if (awaitingPay >= 0) return awaitingPay;

  return periods.length - 1;
}