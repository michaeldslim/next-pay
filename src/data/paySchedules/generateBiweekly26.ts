import { parseDateKey, toDateKey } from "../../utils/pay";
import { BIWEEKLY_2026 } from "./biweekly2026";
import {
  addDays,
  mondayWeek,
  payDateForBiweekly26,
} from "./payDateRules";
import type { PayPeriod, PaySchedule, WorkWeek } from "./types";

const PAYS_PER_YEAR = 26;
const WEEKS_PER_PAY = 2;

function periodFromWeeks(payDate: string, workWeeks: WorkWeek[]): PayPeriod {
  return {
    payDate,
    periodStart: workWeeks[0].start,
    periodEnd: workWeeks[workWeeks.length - 1].end,
    workWeeks,
  };
}

function biweekly26EpochMonday(): Date {
  const firstWeek = BIWEEKLY_2026.periods[0].workWeeks?.[0];
  return parseDateKey(firstWeek?.start ?? "2025-12-15");
}

function buildPayPeriod(monday: Date): { period: PayPeriod; nextMonday: Date } {
  const workWeeks: WorkWeek[] = [];
  let cursor = monday;
  for (let i = 0; i < WEEKS_PER_PAY; i += 1) {
    workWeeks.push(mondayWeek(cursor));
    cursor = addDays(cursor, 7);
  }
  const periodEnd = parseDateKey(workWeeks[WEEKS_PER_PAY - 1].end);
  const pay = payDateForBiweekly26(periodEnd);
  const period = periodFromWeeks(toDateKey(pay), workWeeks);
  return { period, nextMonday: cursor };
}

/** First Mon–Sun week of the first paycheck that falls in this calendar year. */
function mondayForYearStart(year: number): Date {
  let monday = biweekly26EpochMonday();
  for (let guard = 0; guard < 80; guard += 1) {
    const { period, nextMonday } = buildPayPeriod(monday);
    if (parseDateKey(period.payDate).getFullYear() >= year) {
      return monday;
    }
    monday = nextMonday;
  }
  return monday;
}

/** 26 paychecks per year — every two Mon–Sun work weeks. */
export function generateBiweekly26Year(year: number): PaySchedule {
  let monday = year <= 2026 ? biweekly26EpochMonday() : mondayForYearStart(year);

  const rows: PayPeriod[] = [];
  let guard = 0;
  while (
    rows.filter((p) => parseDateKey(p.payDate).getFullYear() === year).length <
      PAYS_PER_YEAR &&
    guard < 40
  ) {
    const { period, nextMonday } = buildPayPeriod(monday);
    rows.push(period);
    monday = nextMonday;
    guard += 1;
  }

  return {
    id: `biweekly-26-${year}`,
    label: `Bi-weekly (26) ${year}`,
    year,
    periods: rows.filter(
      (p) => parseDateKey(p.payDate).getFullYear() === year
    ),
  };
}