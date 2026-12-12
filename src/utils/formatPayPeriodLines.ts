import type { PayPeriod } from "../data/paySchedules/types";
import { formatScheduleDate } from "./formatScheduleDate";

/** One line per work week when available; otherwise the full period span. */
export function formatPayPeriodLines(
  period: PayPeriod,
  language: string
): string[] {
  if (period.workWeeks && period.workWeeks.length > 0) {
    return period.workWeeks.map(
      (w) =>
        `${formatScheduleDate(w.start, language)} – ${formatScheduleDate(w.end, language)}`
    );
  }
  return [
    `${formatScheduleDate(period.periodStart, language)} – ${formatScheduleDate(period.periodEnd, language)}`,
  ];
}