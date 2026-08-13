"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import type { BucketRecord } from "@/lib/db/schema"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { updateRecord, deleteRecord } from "@/app/actions/records"
import { dayName, formatShortDate, todayISO, weekDays } from "@/lib/dates"
import { ArrowUpDown, Check, Pencil, Search, Trash2, X, PlusCircle } from "lucide-react"

type Row =
  | { kind: "record"; record: BucketRecord }
  | { kind: "missing"; iso: string }

export function RecordsView({ records }: { records: BucketRecord[] }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [search, setSearch] = useState("")
  const [filterDate, setFilterDate] = useState("")
  const [sortDesc, setSortDesc] = useState(true)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [editBuckets, setEditBuckets] = useState("")
  const [editStaff, setEditStaff] = useState("")
  const [editNotes, setEditNotes] = useState("")

  const currentWeek = useMemo(() => weekDays(new Date()), [])

  const weeklyTotal = useMemo(
    () =>
      records
        .filter((r) => currentWeek.includes(r.recordDate))
        .reduce((sum, r) => sum + r.buckets, 0),
    [records, currentWeek],
  )

  const filtersActive = search.trim() !== "" || filterDate !== ""

  const rows: Row[] = useMemo(() => {
    let list = [...records]

    if (filterDate) list = list.filter((r) => r.recordDate === filterDate)
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(
        (r) =>
          r.staff.toLowerCase().includes(q) ||
          (r.notes ?? "").toLowerCase().includes(q) ||
          r.recordDate.includes(q) ||
          dayName(r.recordDate).toLowerCase().includes(q),
      )
    }

    list.sort((a, b) =>
      sortDesc ? b.recordDate.localeCompare(a.recordDate) : a.recordDate.localeCompare(b.recordDate),
    )

    const recordRows: Row[] = list.map((record) => ({ kind: "record", record }))

    // Highlight missing days for the current week when not filtering/searching.
    if (!filtersActive) {
      const recordedDates = new Set(records.map((r) => r.recordDate))
      const missingRows: Row[] = currentWeek
        .filter((iso) => !recordedDates.has(iso))
        .map((iso) => ({ kind: "missing" as const, iso }))
      const all = [...recordRows, ...missingRows]
      all.sort((a, b) => {
        const da = a.kind === "record" ? a.record.recordDate : a.iso
        const db = b.kind === "record" ? b.record.recordDate : b.iso
        return sortDesc ? db.localeCompare(da) : da.localeCompare(db)
      })
      return all
    }

    return recordRows
  }, [records, search, filterDate, sortDesc, filtersActive, currentWeek])

  const visibleTotal = useMemo(
    () =>
      rows.reduce((sum, row) => (row.kind === "record" ? sum + row.record.buckets : sum), 0),
    [rows],
  )

  function startEdit(record: BucketRecord) {
    setEditingId(record.id)
    setEditBuckets(String(record.buckets))
    setEditStaff(record.staff)
    setEditNotes(record.notes ?? "")
  }

  function cancelEdit() {
    setEditingId(null)
  }

  function saveEdit(record: BucketRecord) {
    const count = Number(editBuckets)
    if (!editStaff.trim()) return toast.error("Staff name is required.")
    if (editBuckets === "" || !Number.isFinite(count) || count < 0) {
      return toast.error("Enter a valid number of buckets.")
    }
    startTransition(async () => {
      try {
        await updateRecord(record.id, {
          recordDate: record.recordDate,
          staff: editStaff.trim(),
          buckets: Math.trunc(count),
          notes: editNotes.trim(),
        })
        toast.success("Record updated.")
        setEditingId(null)
        router.refresh()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Update failed.")
      }
    })
  }

  function handleDelete(record: BucketRecord) {
    if (!confirm(`Delete the record for ${formatShortDate(record.recordDate)} (${record.buckets} buckets)?`)) return
    startTransition(async () => {
      try {
        await deleteRecord(record.id)
        toast.success("Record deleted.")
        router.refresh()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Delete failed.")
      }
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Daily Records</h1>
          <p className="mt-1 text-muted-foreground">Every bucket record, with running totals.</p>
        </div>
        <Button render={<Link href="/add" />} nativeButton={false} className="gap-2">
          <PlusCircle className="size-4" />
          Add record
        </Button>
      </div>

      <Card>
        <CardHeader className="gap-4">
          <CardTitle>Records</CardTitle>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search staff, notes or day"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                aria-label="Search records"
              />
            </div>
            <div className="flex items-end gap-2">
              <div className="flex flex-col gap-1">
                <Label htmlFor="filter-date" className="sr-only">
                  Filter by date
                </Label>
                <Input
                  id="filter-date"
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-[9.5rem]"
                />
              </div>
              {filtersActive && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch("")
                    setFilterDate("")
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
            <Button variant="outline" className="gap-2" onClick={() => setSortDesc((s) => !s)}>
              <ArrowUpDown className="size-4" />
              Date {sortDesc ? "(newest)" : "(oldest)"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Date</TableHead>
                  <TableHead>Day</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead className="text-right">Buckets Used</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                      No records match your filters.
                    </TableCell>
                  </TableRow>
                )}

                {rows.map((row) => {
                  if (row.kind === "missing") {
                    return (
                      <TableRow key={`missing-${row.iso}`} className="bg-amber-500/10">
                        <TableCell className="font-medium">{formatShortDate(row.iso)}</TableCell>
                        <TableCell>{dayName(row.iso)}</TableCell>
                        <TableCell colSpan={3}>
                          <Badge variant="outline" className="border-amber-500/50 text-amber-700 dark:text-amber-400">
                            No record for this day
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button render={<Link href="/add" />} nativeButton={false} size="sm" variant="ghost">
                            Add
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  }

                  const r = row.record
                  const isEditing = editingId === r.id
                  const isToday = r.recordDate === todayISO()

                  return (
                    <TableRow key={r.id} className={isToday ? "bg-primary/5" : undefined}>
                      <TableCell className="font-medium">
                        {formatShortDate(r.recordDate)}
                        {isToday && <span className="ml-2 text-xs font-semibold text-primary">Today</span>}
                      </TableCell>
                      <TableCell>{dayName(r.recordDate)}</TableCell>
                      <TableCell>
                        {isEditing ? (
                          <Input
                            value={editStaff}
                            onChange={(e) => setEditStaff(e.target.value)}
                            className="h-9 w-24"
                            aria-label="Edit staff"
                          />
                        ) : (
                          r.staff
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {isEditing ? (
                          <Input
                            type="number"
                            min={0}
                            step={1}
                            value={editBuckets}
                            onChange={(e) => setEditBuckets(e.target.value)}
                            className="h-9 w-20 text-right"
                            aria-label="Edit buckets"
                          />
                        ) : (
                          <span className="font-semibold">{r.buckets}</span>
                        )}
                      </TableCell>
                      <TableCell className="max-w-[16rem]">
                        {isEditing ? (
                          <Input
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            className="h-9"
                            aria-label="Edit notes"
                          />
                        ) : (
                          <span className="text-muted-foreground">{r.notes || "—"}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {isEditing ? (
                          <div className="flex justify-end gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => saveEdit(r)}
                              disabled={isPending}
                              aria-label="Save changes"
                            >
                              <Check className="size-4 text-accent-foreground" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={cancelEdit} aria-label="Cancel edit">
                              <X className="size-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-1">
                            <Button size="icon" variant="ghost" onClick={() => startEdit(r)} aria-label="Edit record">
                              <Pencil className="size-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDelete(r)}
                              disabled={isPending}
                              aria-label="Delete record"
                            >
                              <Trash2 className="size-4 text-destructive" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {filtersActive ? "Filtered total" : "Total shown"}:{" "}
              <span className="font-semibold text-foreground tabular-nums">{visibleTotal} buckets</span>
            </p>
            <p className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">
              Weekly Total: {weeklyTotal} buckets
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
