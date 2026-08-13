import { getRecords } from "@/app/actions/records"
import { AddForm } from "@/components/add-form"

export default async function AddPage() {
  const records = await getRecords()
  const existingDates = Array.from(new Set(records.map((r) => r.recordDate)))
  return <AddForm existingDates={existingDates} />
}
