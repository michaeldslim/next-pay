/** Approximate effective withholding rates for planning (not tax advice). */
export type UsState = {
  code: string;
  name: string;
  hasIncomeTax: boolean;
  /** Suggested effective state withholding % on gross when state has income tax */
  defaultWithholdingPercent: number;
};

export const NO_STATE_INCOME_TAX_NOTE =
  "This state has no wage income tax (federal taxes and FICA still apply).";

export const US_STATES: UsState[] = [
  { code: "AL", name: "Alabama", hasIncomeTax: true, defaultWithholdingPercent: 4.5 },
  { code: "AK", name: "Alaska", hasIncomeTax: false, defaultWithholdingPercent: 0 },
  { code: "AZ", name: "Arizona", hasIncomeTax: true, defaultWithholdingPercent: 2.5 },
  { code: "AR", name: "Arkansas", hasIncomeTax: true, defaultWithholdingPercent: 4.4 },
  { code: "CA", name: "California", hasIncomeTax: true, defaultWithholdingPercent: 6.0 },
  { code: "CO", name: "Colorado", hasIncomeTax: true, defaultWithholdingPercent: 4.4 },
  { code: "CT", name: "Connecticut", hasIncomeTax: true, defaultWithholdingPercent: 5.5 },
  { code: "DE", name: "Delaware", hasIncomeTax: true, defaultWithholdingPercent: 5.2 },
  { code: "DC", name: "District of Columbia", hasIncomeTax: true, defaultWithholdingPercent: 6.0 },
  { code: "FL", name: "Florida", hasIncomeTax: false, defaultWithholdingPercent: 0 },
  { code: "GA", name: "Georgia", hasIncomeTax: true, defaultWithholdingPercent: 5.0 },
  { code: "HI", name: "Hawaii", hasIncomeTax: true, defaultWithholdingPercent: 5.7 },
  { code: "ID", name: "Idaho", hasIncomeTax: true, defaultWithholdingPercent: 5.0 },
  { code: "IL", name: "Illinois", hasIncomeTax: true, defaultWithholdingPercent: 4.95 },
  { code: "IN", name: "Indiana", hasIncomeTax: true, defaultWithholdingPercent: 3.0 },
  { code: "IA", name: "Iowa", hasIncomeTax: true, defaultWithholdingPercent: 5.0 },
  { code: "KS", name: "Kansas", hasIncomeTax: true, defaultWithholdingPercent: 5.0 },
  { code: "KY", name: "Kentucky", hasIncomeTax: true, defaultWithholdingPercent: 4.0 },
  { code: "LA", name: "Louisiana", hasIncomeTax: true, defaultWithholdingPercent: 4.0 },
  { code: "ME", name: "Maine", hasIncomeTax: true, defaultWithholdingPercent: 5.5 },
  { code: "MD", name: "Maryland", hasIncomeTax: true, defaultWithholdingPercent: 5.0 },
  { code: "MA", name: "Massachusetts", hasIncomeTax: true, defaultWithholdingPercent: 5.0 },
  { code: "MI", name: "Michigan", hasIncomeTax: true, defaultWithholdingPercent: 4.25 },
  { code: "MN", name: "Minnesota", hasIncomeTax: true, defaultWithholdingPercent: 6.0 },
  { code: "MS", name: "Mississippi", hasIncomeTax: true, defaultWithholdingPercent: 4.5 },
  { code: "MO", name: "Missouri", hasIncomeTax: true, defaultWithholdingPercent: 4.8 },
  { code: "MT", name: "Montana", hasIncomeTax: true, defaultWithholdingPercent: 5.5 },
  { code: "NE", name: "Nebraska", hasIncomeTax: true, defaultWithholdingPercent: 5.0 },
  { code: "NV", name: "Nevada", hasIncomeTax: false, defaultWithholdingPercent: 0 },
  { code: "NH", name: "New Hampshire", hasIncomeTax: false, defaultWithholdingPercent: 0 },
  { code: "NJ", name: "New Jersey", hasIncomeTax: true, defaultWithholdingPercent: 5.5 },
  { code: "NM", name: "New Mexico", hasIncomeTax: true, defaultWithholdingPercent: 4.5 },
  { code: "NY", name: "New York", hasIncomeTax: true, defaultWithholdingPercent: 5.5 },
  { code: "NC", name: "North Carolina", hasIncomeTax: true, defaultWithholdingPercent: 4.5 },
  { code: "ND", name: "North Dakota", hasIncomeTax: true, defaultWithholdingPercent: 2.0 },
  { code: "OH", name: "Ohio", hasIncomeTax: true, defaultWithholdingPercent: 3.5 },
  { code: "OK", name: "Oklahoma", hasIncomeTax: true, defaultWithholdingPercent: 4.5 },
  { code: "OR", name: "Oregon", hasIncomeTax: true, defaultWithholdingPercent: 6.0 },
  { code: "PA", name: "Pennsylvania", hasIncomeTax: true, defaultWithholdingPercent: 3.07 },
  { code: "RI", name: "Rhode Island", hasIncomeTax: true, defaultWithholdingPercent: 5.5 },
  { code: "SC", name: "South Carolina", hasIncomeTax: true, defaultWithholdingPercent: 5.0 },
  { code: "SD", name: "South Dakota", hasIncomeTax: false, defaultWithholdingPercent: 0 },
  { code: "TN", name: "Tennessee", hasIncomeTax: false, defaultWithholdingPercent: 0 },
  { code: "TX", name: "Texas", hasIncomeTax: false, defaultWithholdingPercent: 0 },
  { code: "UT", name: "Utah", hasIncomeTax: true, defaultWithholdingPercent: 4.65 },
  { code: "VT", name: "Vermont", hasIncomeTax: true, defaultWithholdingPercent: 5.5 },
  { code: "VA", name: "Virginia", hasIncomeTax: true, defaultWithholdingPercent: 5.0 },
  { code: "WA", name: "Washington", hasIncomeTax: false, defaultWithholdingPercent: 0 },
  { code: "WV", name: "West Virginia", hasIncomeTax: true, defaultWithholdingPercent: 5.0 },
  { code: "WI", name: "Wisconsin", hasIncomeTax: true, defaultWithholdingPercent: 5.5 },
  { code: "WY", name: "Wyoming", hasIncomeTax: false, defaultWithholdingPercent: 0 },
];

export function getStateByCode(code: string): UsState | undefined {
  return US_STATES.find((s) => s.code === code);
}

export const DEFAULT_STATE_CODE = "TX";

export type FilingStatus = "single" | "married" | "head";

/** Default fixed deductions per paycheck (user can override). */
export const DEFAULT_BENEFITS = {
  health: 125,
  dental: 25,
  vision: 10,
};

/** Federal effective withholding defaults by filing status (planning estimate). */
export const FEDERAL_DEFAULT_PERCENT: Record<FilingStatus, number> = {
  single: 12,
  married: 10,
  head: 11,
};

export const FILING_STATUS_LABELS: Record<FilingStatus, string> = {
  single: "Single",
  married: "Married filing jointly",
  head: "Head of household",
};