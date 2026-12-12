import { parseDateKey } from "../../utils/pay";
import { BIWEEKLY_2026 } from "./biweekly2026";
import { BIWEEKLY_2027 } from "./biweekly2027";
import { generateBiweeklyYear } from "./generateBiweeklyYear";
import type { PayFrequency, PayPeriod, PaySchedule } from "./types";

export { BIWEEKLY_2026 } from "./biweekly2026";
export { BIWEEKLY_2027 } from "./biweekly2027";
export { generateBiweeklyYear } from "./generateBiweeklyYear";

function lastDayOfMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/**
 * Semi-monthly: pay on the 15th and last calendar day of each month (12 × 2 = 24).
 * Work periods: 1st–15th and 16th–end of month (paid on those dates).
 */
export function buildSemimonthlySchedule(year: number): PaySchedule {
  const periods: PayPeriod[] = [];

  for (let month = 0; month < 12; month += 1) {
    const m = String(month + 1).padStart(2, "0");
    const lastDay = lastDayOfMonth(year, month);
    const lastKey = `${year}-${m}-${String(lastDay).padStart(2, "0")}`;

    periods.push({
      payDate: `${year}-${m}-15`,
      periodStart: `${year}-${m}-01`,
      periodEnd: `${year}-${m}-15`,
    });
    periods.push({
      payDate: lastKey,
      periodStart: `${year}-${m}-16`,
      periodEnd: lastKey,
    });
  }

  return {
    id: `semimonthly-${year}`,
    label: `Semi-monthly ${year}`,
    year,
    periods,
  };
}

function periodsForCalendarYear(schedule: PaySchedule, year: number): PayPeriod[] {
  return schedule.periods.filter((p) => parseDateKey(p.payDate).getFullYear() === year);
}

export function resolvePaySchedule(year: number, frequency: PayFrequency): PaySchedule {
  if (frequency === "semimonthly24") {
    return buildSemimonthlySchedule(year);
  }

  if (year === 2026) {
    return {
      ...BIWEEKLY_2026,
      periods: periodsForCalendarYear(BIWEEKLY_2026, 2026),
    };
  }

  if (year === 2027) {
    return {
      ...BIWEEKLY_2027,
      periods: periodsForCalendarYear(BIWEEKLY_2027, 2027),
    };
  }

  const generated = generateBiweeklyYear(year);
  return {
    ...generated,
    periods: periodsForCalendarYear(generated, year),
  };
}

export function getPayScheduleImage(year: number): number | undefined {
  if (year === 2026) {
    return require("../../../assets/pay-schedules/biweekly-2026.jpg");
  }
  return undefined;
}