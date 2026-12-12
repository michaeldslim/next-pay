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
 * 2027 payroll schedule projected from the 2026 table:
 * same paycheck week counts, Mon–Sun weeks continued from 2026, pay-date rules applied.
 * Update when the official 2027 table is published.
 */
export const BIWEEKLY_2027: PaySchedule = {
  id: "biweekly-2027",
  label: "Payroll schedule 2027",
  year: 2027,
  periods: [
    period("2027-01-15", [
      { start: "2026-12-14", end: "2026-12-20" },
      { start: "2026-12-21", end: "2026-12-27" },
      { start: "2026-12-28", end: "2027-01-03" },
    ]),
    period("2027-01-29", [
      { start: "2027-01-04", end: "2027-01-10" },
      { start: "2027-01-11", end: "2027-01-17" },
    ]),
    period("2027-02-15", [
      { start: "2027-01-18", end: "2027-01-24" },
      { start: "2027-01-25", end: "2027-01-31" },
    ]),
    period("2027-02-26", [
      { start: "2027-02-01", end: "2027-02-07" },
      { start: "2027-02-08", end: "2027-02-14" },
    ]),
    period("2027-03-15", [
      { start: "2027-02-15", end: "2027-02-21" },
      { start: "2027-02-22", end: "2027-02-28" },
    ]),
    period("2027-03-31", [
      { start: "2027-03-01", end: "2027-03-07" },
      { start: "2027-03-08", end: "2027-03-14" },
    ]),
    period("2027-04-15", [
      { start: "2027-03-15", end: "2027-03-21" },
      { start: "2027-03-22", end: "2027-03-28" },
    ]),
    period("2027-04-30", [
      { start: "2027-03-29", end: "2027-04-04" },
      { start: "2027-04-05", end: "2027-04-11" },
      { start: "2027-04-12", end: "2027-04-18" },
    ]),
    period("2027-05-14", [
      { start: "2027-04-19", end: "2027-04-25" },
      { start: "2027-04-26", end: "2027-05-02" },
    ]),
    period("2027-05-31", [
      { start: "2027-05-03", end: "2027-05-09" },
      { start: "2027-05-10", end: "2027-05-16" },
    ]),
    period("2027-06-15", [
      { start: "2027-05-17", end: "2027-05-23" },
      { start: "2027-05-24", end: "2027-05-30" },
    ]),
    period("2027-06-30", [
      { start: "2027-05-31", end: "2027-06-06" },
      { start: "2027-06-07", end: "2027-06-13" },
    ]),
    period("2027-07-15", [
      { start: "2027-06-14", end: "2027-06-20" },
      { start: "2027-06-21", end: "2027-06-27" },
      { start: "2027-06-28", end: "2027-07-04" },
    ]),
    period("2027-07-30", [
      { start: "2027-07-05", end: "2027-07-11" },
      { start: "2027-07-12", end: "2027-07-18" },
    ]),
    period("2027-08-13", [
      { start: "2027-07-19", end: "2027-07-25" },
      { start: "2027-07-26", end: "2027-08-01" },
    ]),
    period("2027-08-31", [
      { start: "2027-08-02", end: "2027-08-08" },
      { start: "2027-08-09", end: "2027-08-15" },
    ]),
    period("2027-09-15", [
      { start: "2027-08-16", end: "2027-08-22" },
      { start: "2027-08-23", end: "2027-08-29" },
    ]),
    period("2027-09-30", [
      { start: "2027-08-30", end: "2027-09-05" },
      { start: "2027-09-06", end: "2027-09-12" },
    ]),
    period("2027-10-15", [
      { start: "2027-09-13", end: "2027-09-19" },
      { start: "2027-09-20", end: "2027-09-26" },
    ]),
    period("2027-10-29", [
      { start: "2027-09-27", end: "2027-10-03" },
      { start: "2027-10-04", end: "2027-10-10" },
      { start: "2027-10-11", end: "2027-10-17" },
    ]),
    period("2027-11-15", [
      { start: "2027-10-18", end: "2027-10-24" },
      { start: "2027-10-25", end: "2027-10-31" },
    ]),
    period("2027-11-30", [
      { start: "2027-11-01", end: "2027-11-07" },
      { start: "2027-11-08", end: "2027-11-14" },
    ]),
    period("2027-12-15", [
      { start: "2027-11-15", end: "2027-11-21" },
      { start: "2027-11-22", end: "2027-11-28" },
    ]),
    period("2027-12-31", [
      { start: "2027-11-29", end: "2027-12-05" },
      { start: "2027-12-06", end: "2027-12-12" },
    ]),
  ],
};