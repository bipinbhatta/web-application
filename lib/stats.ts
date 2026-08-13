import type { BucketRecord } from "@/lib/db/schema"
import { dayName, weekDays } from "@/lib/dates"

export type DaySummary = {
  iso: string
  day: string
  buckets: number
  hasRecord: boolean
}

export function bucketsOnDate(records: BucketRecord[], iso: string): number {
  return records.filter((r) => r.recordDate === iso).reduce((sum, r) => sum + r.buckets, 0)
}

export function hasRecordOnDate(records: BucketRecord[], iso: string): boolean {
  return records.some((r) => r.recordDate === iso)
}

// Builds Mon..Sun summary for the week containing `ref`.
export function weekSummary(records: BucketRecord[], ref: Date): DaySummary[] {
  return weekDays(ref).map((iso) => ({
    iso,
    day: dayName(iso),
    buckets: bucketsOnDate(records, iso),
    hasRecord: hasRecordOnDate(records, iso),
  }))
}

export type WeekStats = {
  total: number
  average: number
  recordedDays: number
  highest: DaySummary | null
  lowest: DaySummary | null
  missingDays: DaySummary[]
}

export function weekStats(summary: DaySummary[]): WeekStats {
  const recorded = summary.filter((d) => d.hasRecord)
  const total = summary.reduce((s, d) => s + d.buckets, 0)
  const average = recorded.length ? Math.round(total / recorded.length) : 0

  let highest: DaySummary | null = null
  let lowest: DaySummary | null = null
  for (const d of recorded) {
    if (!highest || d.buckets > highest.buckets) highest = d
    if (!lowest || d.buckets < lowest.buckets) lowest = d
  }

  return {
    total,
    average,
    recordedDays: recorded.length,
    highest,
    lowest,
    missingDays: summary.filter((d) => !d.hasRecord),
  }
}
