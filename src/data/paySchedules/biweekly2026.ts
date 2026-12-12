import type { PayPeriod, PaySchedule, WorkWeek } from "./types";

function period(payDate: string, workWeeks: WorkWeek[]): PayPeriod {
  return {
    payDate,
    periodStart: workWeeks[0].start,
    periodEnd: workWeeks[workWeeks.length - 1].end,
    workWeeks,
  };
}

/**
 * 2026 payroll schedule transcribed from the employer pay table (reference image).
 * Each row lists pay date and the work week(s) included in that check.
 */
export const BIWEEKLY_2026: PaySchedule = {
  id: "biweekly-2026",
  label: "Payroll schedule 2026",
  year: 2026,
  periods: [
    period("2026-01-15", [
      { start: "2025-12-15", end: "2025-12-21" },
      { start: "2025-12-22", end: "2025-12-28" },
      { start: "2025-12-29", end: "2026-01-04" },
    ]),
    period("2026-01-30", [
      { start: "2026-01-05", end: "2026-01-11" },
      { start: "2026-01-12", end: "2026-01-18" },
    ]),
    period("2026-02-13", [
      { start: "2026-01-19", end: "2026-01-25" },
      { start: "2026-01-26", end: "2026-02-01" },
    ]),
    period("2026-02-27", [
      { start: "2026-02-02", end: "2026-02-08" },
      { start: "2026-02-09", end: "2026-02-15" },
    ]),
    period("2026-03-13", [
      { start: "2026-02-16", end: "2026-02-22" },
      { start: "2026-02-23", end: "2026-03-01" },
    ]),
    period("2026-03-31", [
      { start: "2026-03-02", end: "2026-03-08" },
      { start: "2026-03-09", end: "2026-03-15" },
    ]),
    period("2026-04-15", [
      { start: "2026-03-16", end: "2026-03-22" },
      { start: "2026-03-23", end: "2026-03-29" },
    ]),
    period("2026-04-30", [
      { start: "2026-03-30", end: "2026-04-05" },
      { start: "2026-04-06", end: "2026-04-12" },
      { start: "2026-04-13", end: "2026-04-19" },
    ]),
    period("2026-05-15", [
      { start: "2026-04-20", end: "2026-04-26" },
      { start: "2026-04-27", end: "2026-05-03" },
    ]),
    period("2026-05-29", [
      { start: "2026-05-04", end: "2026-05-10" },
      { start: "2026-05-11", end: "2026-05-17" },
    ]),
    period("2026-06-15", [
      { start: "2026-05-18", end: "2026-05-24" },
      { start: "2026-05-25", end: "2026-05-31" },
    ]),
    period("2026-06-30", [
      { start: "2026-06-01", end: "2026-06-07" },
      { start: "2026-06-08", end: "2026-06-14" },
    ]),
    period("2026-07-15", [
      { start: "2026-06-15", end: "2026-06-21" },
      { start: "2026-06-22", end: "2026-06-28" },
      { start: "2026-06-29", end: "2026-07-05" },
    ]),
    period("2026-07-31", [
      { start: "2026-07-06", end: "2026-07-12" },
      { start: "2026-07-13", end: "2026-07-19" },
    ]),
    period("2026-08-14", [
      { start: "2026-07-20", end: "2026-07-26" },
      { start: "2026-07-27", end: "2026-08-02" },
    ]),
    period("2026-08-31", [
      { start: "2026-08-03", end: "2026-08-09" },
      { start: "2026-08-10", end: "2026-08-16" },
    ]),
    period("2026-09-15", [
      { start: "2026-08-17", end: "2026-08-23" },
      { start: "2026-08-24", end: "2026-08-30" },
    ]),
    period("2026-09-30", [
      { start: "2026-08-31", end: "2026-09-06" },
      { start: "2026-09-07", end: "2026-09-13" },
    ]),
    period("2026-10-15", [
      { start: "2026-09-14", end: "2026-09-20" },
      { start: "2026-09-21", end: "2026-09-27" },
    ]),
    period("2026-10-30", [
      { start: "2026-09-28", end: "2026-10-04" },
      { start: "2026-10-05", end: "2026-10-11" },
      { start: "2026-10-12", end: "2026-10-18" },
    ]),
    period("2026-11-13", [
      { start: "2026-10-19", end: "2026-10-25" },
      { start: "2026-10-26", end: "2026-11-01" },
    ]),
    period("2026-11-30", [
      { start: "2026-11-02", end: "2026-11-08" },
      { start: "2026-11-09", end: "2026-11-15" },
    ]),
    period("2026-12-15", [
      { start: "2026-11-16", end: "2026-11-22" },
      { start: "2026-11-23", end: "2026-11-29" },
    ]),
    period("2026-12-31", [
      { start: "2026-11-30", end: "2026-12-06" },
      { start: "2026-12-07", end: "2026-12-13" },
    ]),
  ],
};