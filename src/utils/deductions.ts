import { FilingStatus, getStateByCode } from "../data/usStates";
import type { Settings } from "../context/SettingsContext";
import {
  paychecksPerYear,
  defaultFederalWithholdingRate,
} from "./federalWithholding";
import { roundCents } from "./money";

/** Employee FICA — 2024 statutory rates (paycheck estimate). */
const SOCIAL_SECURITY_RATE = 0.062;
const MEDICARE_RATE = 0.0145;

export type PayBreakdown = {
  gross: number;
  /** Gross minus Section 125-style insurance (health/dental/vision). */
  ficaWages: number;
  /** Wages used for federal/state estimate (also minus 401(k)-style other). */
  incomeTaxWages: number;
  federalTax: number;
  stateTax: number;
  socialSecurity: number;
  medicare: number;
  ficaTotal: number;
  insuranceTotal: number;
  otherDeductions: number;
  totalDeductions: number;
  net: number;
  federalRateUsed: number;
  stateRateUsed: number;
  stateHasIncomeTax: boolean;
};

function federalRateFor(
  incomeTaxWages: number,
  settings: Settings
): number {
  if (settings.useCustomFederalRate) {
    return Math.max(0, settings.customFederalRate);
  }
  return defaultFederalWithholdingRate(
    incomeTaxWages,
    paychecksPerYear(settings.payFrequency),
    settings.filingStatus as FilingStatus
  );
}

function stateRateFor(settings: Settings): number {
  const state = getStateByCode(settings.stateCode);
  if (!state?.hasIncomeTax) return 0;
  if (settings.useCustomStateRate) {
    return Math.max(0, settings.customStateRate);
  }
  return state.defaultWithholdingPercent;
}

export function insurancePerPaycheck(settings: Settings): number {
  return (
    settings.healthInsurancePerPaycheck +
    settings.dentalInsurancePerPaycheck +
    settings.visionInsurancePerPaycheck
  );
}

/** Pre-tax insurance (reduces FICA and income tax withholding bases). */
export function pretaxInsuranceTotal(settings: Settings): number {
  return Math.max(0, insurancePerPaycheck(settings));
}

/** Other pre-tax per pay (e.g. 401(k)) — reduces income tax base, not FICA. */
export function pretaxOtherTotal(settings: Settings): number {
  return Math.max(0, settings.otherDeductionsPerPaycheck);
}

export function ficaTaxableWages(gross: number, settings: Settings): number {
  return Math.max(0, gross - pretaxInsuranceTotal(settings));
}

export function incomeTaxableWages(gross: number, settings: Settings): number {
  return Math.max(0, ficaTaxableWages(gross, settings) - pretaxOtherTotal(settings));
}

export function calculatePayBreakdown(
  gross: number,
  settings: Settings
): PayBreakdown {
  const state = getStateByCode(settings.stateCode);
  const stateHasIncomeTax = state?.hasIncomeTax ?? false;

  const insuranceTotal = pretaxInsuranceTotal(settings);
  const otherDeductions = pretaxOtherTotal(settings);
  const ficaWages = ficaTaxableWages(gross, settings);
  const incomeTaxWages = incomeTaxableWages(gross, settings);

  const federalRateUsed = federalRateFor(incomeTaxWages, settings);
  const stateRateUsed = stateRateFor(settings);

  const federalTax = roundCents(
    incomeTaxWages * (federalRateUsed / 100)
  );
  const stateTax = stateHasIncomeTax
    ? roundCents(incomeTaxWages * (stateRateUsed / 100))
    : 0;

  let socialSecurity = 0;
  let medicare = 0;
  if (settings.includeFica && ficaWages > 0) {
    socialSecurity = roundCents(ficaWages * SOCIAL_SECURITY_RATE);
    medicare = roundCents(ficaWages * MEDICARE_RATE);
  }
  const ficaTotal = roundCents(socialSecurity + medicare);

  const totalDeductions = roundCents(
    federalTax + stateTax + ficaTotal + insuranceTotal + otherDeductions
  );
  const net = roundCents(Math.max(0, gross - totalDeductions));

  return {
    gross,
    ficaWages,
    incomeTaxWages,
    federalTax,
    stateTax,
    socialSecurity,
    medicare,
    ficaTotal,
    insuranceTotal,
    otherDeductions,
    totalDeductions,
    net,
    federalRateUsed,
    stateRateUsed,
    stateHasIncomeTax,
  };
}