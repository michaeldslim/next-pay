/** Display hours without unnecessary trailing zeros (8 → "8", 8.25 → "8.25"). */
export function formatHoursDisplay(hours: number): string {
  const rounded = Math.round(hours * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded);
}

/** While typing: digits with at most one decimal point. */
export function isPartialHoursText(text: string): boolean {
  const t = text.replace(",", ".").trim();
  if (t === "" || t === ".") return true;
  return /^\d+(\.\d*)?$/.test(t) || /^\.\d+$/.test(t);
}

export function parseHoursText(text: string): number | null {
  const t = text.replace(",", ".").trim();
  if (t === "" || t === ".") return null;
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : null;
}