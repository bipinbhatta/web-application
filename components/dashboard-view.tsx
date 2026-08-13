"use client"

import Link from "next/link"
import { useMemo } from "react"
import type { BucketRecord } from "@/lib/db/schema"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatLongDate, todayISO } from "@/lib/dates"
import { bucketsOnDate, hasRecordOnDate, weekStats, weekSummary } from "@/lib/stats"
import { AlertTriangle, PlusCircle, Container, CalendarDays, TrendingUp, ClipboardList } from "lucide-react"

export function DashboardView({ records }: { records: BucketRecord[] }) {
  const data = useMemo(() => {
    const today = todayISO()
    const now = new Date()
    const summary = weekSummary(records, now)
    const stats = weekStats(summary)
    return {
      today,
      todayBuckets: bucketsOnDate(records, today),
      todayRecorded: hasRecordOnDate(records, today),
      weekTotal: stats.total,
      average: stats.average,
      totalRecords: records.length,
    }
  }, [records])

  const stats = [
    { label: "Buckets used today", value: data.todayBuckets, icon: Container, hint: data.todayRecorded ? "Recorded" : "Not yet recorded" },
    { label: "Total this week", value: data.weekTotal, icon: CalendarDays, hint: "Monday to Sunday" },
    { label: "Average per day", value: data.average, icon: TrendingUp, hint: "Across recorded days" },
    { label: "Records entered", value: data.totalRecords, icon: ClipboardList, hint: "All time" },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{formatLongDate(data.today)}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-balance">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Daily bucket usage at a glance.</p>
        </div>
        <Button render={<Link href="/add" />} nativeButton={false} size="lg" className="h-12 gap-2 text-base">
          <PlusCircle className="size-5" />
          Add Bucket Use
        </Button>
      </div>

      {!data.todayRecorded && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium">Today&apos;s bucket usage has not been recorded.</p>
            <Button render={<Link href="/add" />} nativeButton={false} size="sm" variant="outline" className="w-fit border-destructive/40 text-destructive hover:bg-destructive/10">
              Record now
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              <s.icon className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-extrabold tabular-nums tracking-tight">{s.value}</div>
              <p className="mt-1 text-xs text-muted-foreground">{s.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent records</CardTitle>
        </CardHeader>
        <CardContent>
          {records.length === 0 ? (
            <p className="text-sm text-muted-foreground">No records yet. Add your first bucket use to get started.</p>
          ) : (
            <ul className="divide-y divide-border">
              {records.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{formatLongDate(r.recordDate)}</p>
                    <p className="text-sm text-muted-foreground">
                      {r.staff}
                      {r.notes ? ` — ${r.notes}` : ""}
                    </p>
                  </div>
                  <span className="text-lg font-bold tabular-nums text-primary">{r.buckets}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
