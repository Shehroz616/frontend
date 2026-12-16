export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function monthLabel(month: number, year: number) {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// "2026-10-01" -> "Thu, 01 Oct"
export function formatDay(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function daysInclusive(start: string, end: string) {
  const ms = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((ms(end) - ms(start)) / 86_400_000) + 1;
}

// "Mon, 05 Oct – Fri, 09 Oct (5 days)" or just "Mon, 05 Oct"
export function formatRange(start: string, end: string) {
  if (start === end) return formatDay(start);
  return `${formatDay(start)} – ${formatDay(end)} (${daysInclusive(start, end)} days)`;
}