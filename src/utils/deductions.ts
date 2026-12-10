import {
  FEDERAL_DEFAULT_PERCENT,
  FilingStatus,
  getStateByCode,
} from "../data/usStates";
import type { Settings } from "../context/SettingsContext";

/** 2024 rates — paycheck estimator only */
const SOCIAL_SECURITY_RATE = 0.062;
const MEDICARE_RATE = 0.0145;

export type PayBreakdown = {
  gross: number;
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

function federalRateFor(settings: Settings): number {
  if (settings.useCustomFederalRate) {
    return Math.max(0, settings.customFederalRate);
  }
  return FEDERAL_DEFAULT_PERCENT[settings.filingStatus as FilingStatus];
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

export function calculatePayBreakdown(
  gross: number,
  settings: Settings
): PayBreakdown {
  const state = getStateByCode(settings.stateCode);
  const stateHasIncomeTax = state?.hasIncomeTax ?? false;

  const federalRateUsed = federalRateFor(settings);
  const stateRateUsed = stateRateFor(settings);

  const federalTax = gross * (federalRateUsed / 100);
  const stateTax = stateHasIncomeTax ? gross * (stateRateUsed / 100) : 0;

  let socialSecurity = 0;
  let medicare = 0;
  if (settings.includeFica && gross > 0) {
    socialSecurity = gross * SOCIAL_SECURITY_RATE;
    medicare = gross * MEDICARE_RATE;
  }
  const ficaTotal = socialSecurity + medicare;

  const insuranceTotal = insurancePerPaycheck(settings);
  const otherDeductions = Math.max(0, settings.otherDeductionsPerPaycheck);

  const totalDeductions =
    federalTax + stateTax + ficaTotal + insuranceTotal + otherDeductions;
  const net = Math.max(0, gross - totalDeductions);

  return {
    gross,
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