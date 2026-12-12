import type { PayFrequency } from "../data/paySchedules/types";
import type { FilingStatus } from "../data/usStates";

/** Pay periods used to annualize wages for withholding bands. */
export function paychecksPerYear(frequency: PayFrequency): number {
  return frequency === "biweekly26" ? 26 : 24;
}

/**
 * Approximate federal income-tax withholding rate on income-tax wages
 * (after §125 insurance), tuned to 2024 IRS pub. 15-T style paychecks.
 * Flat defaults (e.g. 10% married) over-withhold vs typical W-4 stubs.
 */
const WITHHOLDING_RATE_BY_ANNUAL_WAGES: Record<
  FilingStatus,
  readonly { upTo: number; rate: number }[]
> = {
  married: [
    { upTo: 30_000, rate: 0.035 },
    { upTo: 50_000, rate: 0.048 },
    { upTo: 75_000, rate: 0.0613 },
    // ~$87k annual income-tax wages ($3,629/check × 24, no §125)
    { upTo: 92_000, rate: 0.069957 },
    { upTo: 100_000, rate: 0.071 },
    { upTo: 150_000, rate: 0.082 },
    { upTo: 250_000, rate: 0.095 },
    { upTo: Infinity, rate: 0.105 },
  ],
  single: [
    { upTo: 18_000, rate: 0.04 },
    { upTo: 35_000, rate: 0.055 },
    { upTo: 60_000, rate: 0.068 },
    { upTo: 90_000, rate: 0.078 },
    { upTo: 140_000, rate: 0.09 },
    { upTo: 220_000, rate: 0.11 },
    { upTo: Infinity, rate: 0.12 },
  ],
  head: [
    { upTo: 24_000, rate: 0.038 },
    { upTo: 42_000, rate: 0.052 },
    { upTo: 68_000, rate: 0.065 },
    { upTo: 95_000, rate: 0.075 },
    { upTo: 145_000, rate: 0.088 },
    { upTo: 230_000, rate: 0.1 },
    { upTo: Infinity, rate: 0.11 },
  ],
};

export function defaultFederalWithholdingRate(
  incomeTaxWagesPerPeriod: number,
  paychecksPerYearCount: number,
  filingStatus: FilingStatus
): number {
  if (incomeTaxWagesPerPeriod <= 0) return 0;
  const annualWages = incomeTaxWagesPerPeriod * paychecksPerYearCount;
  const bands = WITHHOLDING_RATE_BY_ANNUAL_WAGES[filingStatus];
  for (const band of bands) {
    if (annualWages <= band.upTo) {
      return band.rate * 100;
    }
  }
  return bands[bands.length - 1].rate * 100;
}