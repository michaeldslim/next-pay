import { parseDateKey } from "../../utils/pay";
import { BIWEEKLY_2026 } from "./biweekly2026";
import { BIWEEKLY_2027 } from "./biweekly2027";
import { BIWEEKLY_2028 } from "./biweekly2028";
import { generateBiweekly26Year } from "./generateBiweekly26";
import { generatePayroll24Year } from "./generatePayroll24";
import type { PayFrequency, PaySchedule } from "./types";

export { BIWEEKLY_2026 } from "./biweekly2026";
export { BIWEEKLY_2027 } from "./biweekly2027";
export { BIWEEKLY_2028 } from "./biweekly2028";
export { generatePayroll24Year } from "./generatePayroll24";
export { generateBiweekly26Year } from "./generateBiweekly26";

export function resolvePaySchedule(year: number, frequency: PayFrequency): PaySchedule {
  if (frequency === "biweekly26") {
    return generateBiweekly26Year(year);
  }
  return generatePayroll24Year(year);
}
