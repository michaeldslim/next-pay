import type { PaySchedule } from "./types";

/**
 * 2026 bi-weekly payroll schedule transcribed from the employer pay table.
 */
export const BIWEEKLY_2026: PaySchedule = {
  id: "biweekly-2026",
  label: "Bi-weekly payroll 2026",
  year: 2026,
  periods: [
    { payDate: "2026-01-15", periodStart: "2025-12-15", periodEnd: "2026-01-04" },
    { payDate: "2026-01-30", periodStart: "2026-01-05", periodEnd: "2026-01-18" },
    { payDate: "2026-02-13", periodStart: "2026-01-19", periodEnd: "2026-02-01" },
    { payDate: "2026-02-27", periodStart: "2026-02-02", periodEnd: "2026-02-15" },
    { payDate: "2026-03-13", periodStart: "2026-02-16", periodEnd: "2026-03-01" },
    { payDate: "2026-03-31", periodStart: "2026-03-02", periodEnd: "2026-03-15" },
    { payDate: "2026-04-15", periodStart: "2026-03-16", periodEnd: "2026-03-29" },
    { payDate: "2026-04-30", periodStart: "2026-03-30", periodEnd: "2026-04-19" },
    { payDate: "2026-05-15", periodStart: "2026-04-20", periodEnd: "2026-05-03" },
    { payDate: "2026-05-29", periodStart: "2026-05-04", periodEnd: "2026-05-17" },
    { payDate: "2026-06-15", periodStart: "2026-05-18", periodEnd: "2026-05-31" },
    { payDate: "2026-06-30", periodStart: "2026-06-01", periodEnd: "2026-06-14" },
    { payDate: "2026-07-15", periodStart: "2026-06-15", periodEnd: "2026-07-05" },
    { payDate: "2026-07-31", periodStart: "2026-07-06", periodEnd: "2026-07-19" },
    { payDate: "2026-08-14", periodStart: "2026-07-20", periodEnd: "2026-08-02" },
    { payDate: "2026-08-31", periodStart: "2026-08-03", periodEnd: "2026-08-16" },
    { payDate: "2026-09-15", periodStart: "2026-08-17", periodEnd: "2026-08-30" },
    { payDate: "2026-09-30", periodStart: "2026-08-31", periodEnd: "2026-09-13" },
    { payDate: "2026-10-15", periodStart: "2026-09-14", periodEnd: "2026-09-27" },
    { payDate: "2026-10-30", periodStart: "2026-09-28", periodEnd: "2026-10-18" },
    { payDate: "2026-11-13", periodStart: "2026-10-19", periodEnd: "2026-11-01" },
    { payDate: "2026-11-30", periodStart: "2026-11-02", periodEnd: "2026-11-15" },
    { payDate: "2026-12-15", periodStart: "2026-11-16", periodEnd: "2026-11-29" },
    { payDate: "2026-12-31", periodStart: "2026-11-30", periodEnd: "2026-12-13" },
  ],
};