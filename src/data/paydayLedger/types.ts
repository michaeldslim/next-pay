/** Deduction snapshot frozen on each ledger update. */
export type PaydayLedgerDeductions = {
  federalTax: number;
  stateTax: number;
  ficaTotal: number;
  insuranceTotal: number;
  otherDeductions: number;
  totalDeductions: number;
  federalRateUsed: number;
  stateRateUsed: number;
  stateHasIncomeTax: boolean;
};

/** Estimated take-home snapshot for one paycheck (from schedule apply). */
export type PaydayLedgerEntry = {
  payDate: string;
  /** Pay period from schedule (if applied from sheet). */
  periodStart?: string;
  periodEnd?: string;
  gross: number;
  net: number;
  totalHours: number;
  workDayCount: number;
  /** Work days tied to this paycheck when saved. */
  workDayKeys: string[];
  hourlyRate: number;
  stateCode: string;
  deductions?: PaydayLedgerDeductions;
  /** First time this pay date was recorded */
  createdAt: string;
  /** ISO timestamp when this row was last updated */
  updatedAt: string;
};