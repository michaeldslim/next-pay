import type { PaySchedule } from "./types";

/**
 * 2027 bi-weekly schedule from the 2026 pattern (Mon–Sun periods, pay-date rules).
 * Not a plain +1-year copy — weeks align to the 2027 calendar.
 */
export const BIWEEKLY_2027: PaySchedule = {
  id: "biweekly-2027",
  label: "Bi-weekly payroll 2027",
  year: 2027,
  periods: [
    { payDate: "2027-01-15", periodStart: "2026-12-14", periodEnd: "2027-01-03" },
    { payDate: "2027-01-29", periodStart: "2027-01-04", periodEnd: "2027-01-17" },
    { payDate: "2027-02-15", periodStart: "2027-01-18", periodEnd: "2027-01-31" },
    { payDate: "2027-02-26", periodStart: "2027-02-01", periodEnd: "2027-02-14" },
    { payDate: "2027-03-15", periodStart: "2027-02-15", periodEnd: "2027-02-28" },
    { payDate: "2027-03-31", periodStart: "2027-03-01", periodEnd: "2027-03-14" },
    { payDate: "2027-04-15", periodStart: "2027-03-15", periodEnd: "2027-03-28" },
    { payDate: "2027-04-30", periodStart: "2027-03-29", periodEnd: "2027-04-18" },
    { payDate: "2027-05-14", periodStart: "2027-04-19", periodEnd: "2027-05-02" },
    { payDate: "2027-05-31", periodStart: "2027-05-03", periodEnd: "2027-05-16" },
    { payDate: "2027-06-15", periodStart: "2027-05-17", periodEnd: "2027-05-30" },
    { payDate: "2027-06-30", periodStart: "2027-05-31", periodEnd: "2027-06-13" },
    { payDate: "2027-07-15", periodStart: "2027-06-14", periodEnd: "2027-07-04" },
    { payDate: "2027-07-30", periodStart: "2027-07-05", periodEnd: "2027-07-18" },
    { payDate: "2027-08-13", periodStart: "2027-07-19", periodEnd: "2027-08-01" },
    { payDate: "2027-08-31", periodStart: "2027-08-02", periodEnd: "2027-08-15" },
    { payDate: "2027-09-15", periodStart: "2027-08-16", periodEnd: "2027-08-29" },
    { payDate: "2027-09-30", periodStart: "2027-08-30", periodEnd: "2027-09-12" },
    { payDate: "2027-10-15", periodStart: "2027-09-13", periodEnd: "2027-09-26" },
    { payDate: "2027-10-29", periodStart: "2027-09-27", periodEnd: "2027-10-17" },
    { payDate: "2027-11-15", periodStart: "2027-10-18", periodEnd: "2027-10-31" },
    { payDate: "2027-11-30", periodStart: "2027-11-01", periodEnd: "2027-11-14" },
    { payDate: "2027-12-15", periodStart: "2027-11-15", periodEnd: "2027-11-28" },
    { payDate: "2027-12-31", periodStart: "2027-11-29", periodEnd: "2027-12-12" },
  ],
};