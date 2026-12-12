export type PayPeriod = {
  /** Check / direct-deposit date (YYYY-MM-DD) */
  payDate: string;
  periodStart: string;
  periodEnd: string;
};

export type PaySchedule = {
  id: string;
  label: string;
  year: number;
  periods: PayPeriod[];
};

/** 26 checks per year (bi-weekly). 24 = semi-monthly (15th & month end). */
export type PayFrequency = "biweekly26" | "semimonthly24";