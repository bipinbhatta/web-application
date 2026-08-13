// All dates handled as local "YYYY-MM-DD" strings to avoid timezone drift.

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export function todayISO(): string {
  return toISODate(new Date())
}

// Monday as start of week.
export function startOfWeek(d: Date): Date {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const day = (date.getDay() + 6) % 7 // Mon=0 ... Sun=6
  date.setDate(date.getDate() - day)
  return date
}

export function addDays(d: Date, days: number): Date {
  const date = new Date(d)
  date.setDate(date.getDate() + days)
  return date
}

// Returns the 7 ISO date strings for the week containing `ref` (Mon..Sun).
export function weekDays(ref: Date): string[] {
  const start = startOfWeek(ref)
  return Array.from({ length: 7 }, (_, i) => toISODate(addDays(start, i)))
}

export function dayName(iso: string): string {
  const idx = (parseISODate(iso).getDay() + 6) % 7
  return DAY_NAMES[idx]
}

export function shortDayName(iso: string): string {
  return dayName(iso).slice(0, 3)
}

export function formatLongDate(iso: string): string {
  return parseISODate(iso).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export function formatShortDate(iso: string): string {
  return parseISODate(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export function weekRangeLabel(ref: Date): string {
  const days = weekDays(ref)
  return `${formatShortDate(days[0])} – ${formatShortDate(days[6])}`
}
