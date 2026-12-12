import { parseDateKey } from "../../utils/pay";
import { BIWEEKLY_2026 } from "./biweekly2026";
import { BIWEEKLY_2027 } from "./biweekly2027";
import { BIWEEKLY_2028 } from "./biweekly2028";
import {
  addDays,
  mondayWeek,
  payDateForPayroll24Row,
} from "./payDateRules";
import type { PayPeriod, PaySchedule, WorkWeek } from "./types";

/** Work weeks per paycheck row on the 2026 reference schedule (24 rows). */
export const PAYROLL_24_WEEK_COUNTS = [
  3, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2,
] as const;

const STATIC_BY_YEAR: Record<number, PaySchedule> = {
  2026: BIWEEKLY_2026,
  2027: BIWEEKLY_2027,
  2028: BIWEEKLY_2028,
};

function periodFromWeeks(payDate: string, workWeeks: WorkWeek[]): PayPeriod {
  return {
    payDate,
    periodStart: workWeeks[0].start,
    periodEnd: workWeeks[workWeeks.length - 1].end,
    workWeeks,
  };
}

function mondayAfterPeriods(periods: PayPeriod[]): Date {
  const last = periods[periods.length - 1];
  const weeks = last.workWeeks;
  const lastEnd = weeks?.length
    ? weeks[weeks.length - 1].end
    : last.periodEnd;
  return addDays(parseDateKey(lastEnd), 1);
}

function build24RowsFromMonday(startMonday: Date): PayPeriod[] {
  let monday = startMonday;
  const rows: PayPeriod[] = [];

  PAYROLL_24_WEEK_COUNTS.forEach((weekCount, index) => {
    const workWeeks: WorkWeek[] = [];
    for (let w = 0; w < weekCount; w += 1) {
      workWeeks.push(mondayWeek(monday));
      monday = addDays(monday, 7);
    }
    const periodStart = parseDateKey(workWeeks[0].start);
    const periodEnd = parseDateKey(workWeeks[workWeeks.length - 1].end);
    const pay = payDateForPayroll24Row(periodStart, periodEnd, index === 0);
    rows.push(
      periodFromWeeks(
        `${pay.getFullYear()}-${String(pay.getMonth() + 1).padStart(2, "0")}-${String(pay.getDate()).padStart(2, "0")}`,
        workWeeks
      )
    );
  });

  return rows;
}

function periodsInCalendarYear(
  schedule: PaySchedule,
  year: number
): PayPeriod[] {
  return schedule.periods.filter(
    (p) => parseDateKey(p.payDate).getFullYear() === year
  );
}

/** Monday that starts the 24-pay work-week cycle for this calendar year. */
function payroll24CycleStartMonday(year: number): Date {
  const first2026 = BIWEEKLY_2026.periods[0].workWeeks?.[0]?.start;
  if (year === 2026 && first2026) {
    return parseDateKey(first2026);
  }

  const prevStatic = STATIC_BY_YEAR[year - 1];
  if (prevStatic) {
    return mondayAfterPeriods(prevStatic.periods);
  }

  const prevStart = payroll24CycleStartMonday(year - 1);
  const prevCycle = build24RowsFromMonday(prevStart);
  return mondayAfterPeriods(prevCycle);
}

/** 24 paychecks per year — employer table format (Mon–Sun work weeks). */
export function generatePayroll24Year(year: number): PaySchedule {
  const pinned = STATIC_BY_YEAR[year];
  if (pinned) {
    return {
      ...pinned,
      periods: periodsInCalendarYear(pinned, year),
    };
  }

  const startMonday = payroll24CycleStartMonday(year);
  const built = build24RowsFromMonday(startMonday);

  return {
    id: `payroll-24-${year}`,
    label: `Payroll schedule ${year}`,
    year,
    periods: built.filter(
      (p) => parseDateKey(p.payDate).getFullYear() === year
    ),
  };
}