import { getRecords } from "@/app/actions/records"
import { RecordsView } from "@/components/records-view"

export default async function RecordsPage() {
  const records = await getRecords()
  return <RecordsView records={records} />
}
