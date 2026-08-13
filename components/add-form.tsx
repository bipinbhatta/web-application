"use client"

import { useMemo, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createRecord } from "@/app/actions/records"
import { todayISO, formatLongDate } from "@/lib/dates"
import { AlertTriangle, Save, Eraser } from "lucide-react"

export function AddForm({ existingDates }: { existingDates: string[] }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [date, setDate] = useState(todayISO())
  const [buckets, setBuckets] = useState("")
  const [staff, setStaff] = useState("")
  const [notes, setNotes] = useState("")
  const [allowDuplicate, setAllowDuplicate] = useState(false)
  const staffRef = useRef<HTMLInputElement>(null)

  const isDuplicate = useMemo(() => existingDates.includes(date), [existingDates, date])

  function resetForm() {
    setDate(todayISO())
    setBuckets("")
    setStaff("")
    setNotes("")
    setAllowDuplicate(false)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const bucketCount = Number(buckets)
    if (!date) return toast.error("Please choose a date.")
    if (!staff.trim()) return toast.error("Please enter a staff name or initials.")
    if (buckets === "" || !Number.isFinite(bucketCount) || bucketCount < 0) {
      return toast.error("Please enter a valid number of buckets.")
    }
    if (isDuplicate && !allowDuplicate) {
      return toast.error("A record already exists for this date. Confirm below to add another.")
    }

    startTransition(async () => {
      try {
        await createRecord({
          recordDate: date,
          staff: staff.trim(),
          buckets: Math.trunc(bucketCount),
          notes: notes.trim(),
        })
        toast.success("Bucket usage recorded successfully.")
        resetForm()
        router.refresh()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.")
      }
    })
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Add Bucket Use</h1>
        <p className="mt-1 text-muted-foreground">Record today&apos;s buckets in a few seconds.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New record</CardTitle>
          <CardDescription>All fields except notes are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  max={todayISO()}
                  onChange={(e) => {
                    setDate(e.target.value)
                    setAllowDuplicate(false)
                  }}
                  className="h-12"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="buckets">Number of buckets used</Label>
                <Input
                  id="buckets"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  placeholder="e.g. 28"
                  value={buckets}
                  onChange={(e) => setBuckets(e.target.value)}
                  className="h-12 text-lg"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="staff">Staff name or initials</Label>
              <Input
                id="staff"
                ref={staffRef}
                placeholder="e.g. JM"
                value={staff}
                onChange={(e) => setStaff(e.target.value)}
                className="h-12"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                placeholder="Anything worth noting about today's usage"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>

            {isDuplicate && (
              <label className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span className="flex-1">
                  A record already exists for {formatLongDate(date)}.
                  <span className="mt-2 flex items-center gap-2 font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={allowDuplicate}
                      onChange={(e) => setAllowDuplicate(e.target.checked)}
                      className="size-4 accent-primary"
                    />
                    Yes, intentionally add another record for this date.
                  </span>
                </span>
              </label>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit" size="lg" disabled={isPending} className="h-12 flex-1 gap-2 text-base">
                <Save className="size-5" />
                {isPending ? "Saving..." : "Save Record"}
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={resetForm}
                disabled={isPending}
                className="h-12 gap-2 text-base sm:w-40"
              >
                <Eraser className="size-5" />
                Clear
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
