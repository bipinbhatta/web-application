import { getRecords } from "@/app/actions/records"
import { DashboardView } from "@/components/dashboard-view"

export default async function DashboardPage() {
  const records = await getRecords()
  return <DashboardView records={records} />
}
