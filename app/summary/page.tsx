import { getRecords } from "@/app/actions/records"
import { SummaryView } from "@/components/summary-view"

export default async function SummaryPage() {
  const records = await getRecords()
  return <SummaryView records={records} />
}
