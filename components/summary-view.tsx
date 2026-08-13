"use client"

import { useMemo, useState } from "react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
import type { BucketRecord } from "@/lib/db/schema"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { addDays, shortDayName, startOfWeek, weekRangeLabel, todayISO } from "@/lib/dates"
import { weekStats, weekSummary } from "@/lib/stats"
import { ChevronLeft, ChevronRight, AlertTriangle, ArrowUp, ArrowDown, CalendarClock } from "lucide-react"

const chartConfig = {
  buckets: { label: "Buckets", color: "var(--chart-1)" },
} satisfies ChartConfig

export function SummaryView({ records }: { records: BucketRecord[] }) {
  // Offset in weeks from the current week (0 = current, -1 = previous, +1 = next).
  const [weekOffset, setWeekOffset] = useState(0)

  const refDate = useMemo(() => addDays(startOfWeek(new Date()), weekOffset * 7), [weekOffset])

  const summary = useMemo(() => weekSummary(records, refDate), [records, refDate])
  const stats = useMemo(() => weekStats(summary), [summary])
  const rangeLabel = useMemo(() => weekRangeLabel(refDate), [refDate])

  const chartData = summary.map((d) => ({ day: shortDayName(d.iso), buckets: d.buckets, hasRecord: d.hasRecord }))
  const today = todayISO()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Weekly Summary</h1>
          <p className="mt-1 text-muted-foreground">{rangeLabel}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1" onClick={() => setWeekOffset((w) => w - 1)}>
            <ChevronLeft className="size-4" />
            Previous
          </Button>
          <Button
            variant={weekOffset === 0 ? "default" : "outline"}
            size="sm"
            onClick={() => setWeekOffset(0)}
          >
            Current Week
          </Button>
          <Button variant="outline" size="sm" className="gap-1" onClick={() => setWeekOffset((w) => w + 1)}>
            Next
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {stats.missingDays.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3.5 text-amber-700 dark:text-amber-400"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <p className="font-medium">
            {stats.missingDays.length} day{stats.missingDays.length > 1 ? "s" : ""} missing this week:{" "}
            {stats.missingDays.map((d) => d.day).join(", ")}.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Weekly total" value={`${stats.total}`} hint="buckets" icon={CalendarClock} />
        <StatCard label="Daily average" value={`${stats.average}`} hint="per recorded day" icon={CalendarClock} />
        <StatCard
          label="Highest day"
          value={stats.highest ? `${stats.highest.buckets}` : "—"}
          hint={stats.highest ? stats.highest.day : "no data"}
          icon={ArrowUp}
        />
        <StatCard
          label="Lowest day"
          value={stats.lowest ? `${stats.lowest.buckets}` : "—"}
          hint={stats.lowest ? stats.lowest.day : "no data"}
          icon={ArrowDown}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Bucket Usage</CardTitle>
          <CardDescription>Buckets used per day — {rangeLabel}</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.total === 0 ? (
            <div className="flex h-[300px] items-center justify-center text-muted-foreground">
              No bucket usage recorded for this week.
            </div>
          ) : (
            <ChartContainer config={chartConfig} className="h-[320px] w-full">
              <BarChart data={chartData} margin={{ top: 24, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={36}
                  allowDecimals={false}
                  label={{ value: "Buckets", angle: -90, position: "insideLeft", style: { fill: "var(--muted-foreground)" } }}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey="buckets" fill="var(--color-buckets)" radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="buckets" position="top" className="fill-foreground text-xs font-medium" />
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daily breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Day</TableHead>
                  <TableHead className="text-right">Buckets Used</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.map((d) => (
                  <TableRow key={d.iso} className={d.iso === today ? "bg-primary/5" : undefined}>
                    <TableCell className="font-medium">
                      {d.day}
                      {d.iso === today && <span className="ml-2 text-xs font-semibold text-primary">Today</span>}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {d.hasRecord ? (
                        <span className="font-semibold">{d.buckets}</span>
                      ) : (
                        <Badge variant="outline" className="border-amber-500/50 text-amber-700 dark:text-amber-400">
                          Missing
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell className="font-semibold">Weekly total</TableCell>
                  <TableCell className="text-right font-bold tabular-nums">{stats.total}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string
  value: string
  hint: string
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="size-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-extrabold tabular-nums tracking-tight">{value}</div>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  )
}
