import { eachDayInRange, parseDateKey, toDateKey } from "../../utils/pay";
import type { PayPeriod } from "./types";

function isWeekendKey(key: string): boolean {
  const day = parseDateKey(key).getDay();
  return day === 0 || day === 6;
}

/** All calendar days in a paycheck's work weeks (optional weekend filter). */
export function payPeriodWorkDayKeys(
  period: PayPeriod,
  excludeWeekends: boolean
): string[] {
  const ranges =
    period.workWeeks && period.workWeeks.length > 0
      ? period.workWeeks
      : [{ start: period.periodStart, end: period.periodEnd }];

  const keys = new Set<string>();
  for (const range of ranges) {
    for (const day of eachDayInRange(
      parseDateKey(range.start),
      parseDateKey(range.end)
    )) {
      const key = toDateKey(day);
      if (excludeWeekends && isWeekendKey(key)) continue;
      keys.add(key);
    }
  }

  return [...keys].sort();
}