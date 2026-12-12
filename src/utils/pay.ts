/** Rough full-time year: hours/day × 5 days × 52 weeks. */
export function estimatedYearlyGross(
  hourlyRate: number,
  hoursPerDay: number
): number {
  if (hourlyRate <= 0 || hoursPerDay <= 0) return 0;
  return hourlyRate * hoursPerDay * 5 * 52;
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function calculateTotalPay(
  workDayKeys: string[],
  hoursByDay: Record<string, number>,
  defaultHours: number,
  hourlyRate: number
): number {
  let total = 0;
  for (const key of workDayKeys) {
    const hours = hoursByDay[key] ?? defaultHours;
    total += hours * hourlyRate;
  }
  return total;
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function eachDayInRange(start: Date, end: Date): Date[] {
  const from = start <= end ? start : end;
  const to = start <= end ? end : start;
  const days: Date[] = [];
  const cur = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const last = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  while (cur <= last) {
    days.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}