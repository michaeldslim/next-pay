export type WorkWeek = {
  start: string;
  end: string;
};

export type PayPeriod = {
  /** Check / direct-deposit date (YYYY-MM-DD) */
  payDate: string;
  /** Full span (first work week start → last work week end). */
  periodStart: string;
  periodEnd: string;
  /** Employer table lists one or more Mon–Sun (or Sun–Sat) work weeks per paycheck. */
  workWeeks?: WorkWeek[];
};

export type PaySchedule = {
  id: string;
  label: string;
  year: number;
  periods: PayPeriod[];
};

/** 26 = every two work weeks; 24 = employer payroll table (24 pay dates). */
export type PayFrequency = "biweekly26" | "semimonthly24";