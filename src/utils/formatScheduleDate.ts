import { parseDateKey } from "./pay";

export function formatScheduleDate(dateKey: string, language: string): string {
  const locale = language.startsWith("ko") ? "ko-KR" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parseDateKey(dateKey));
}