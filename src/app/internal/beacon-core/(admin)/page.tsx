import { verifyAdmin } from '@/lib/admin/admin-auth'
import { getAggregatedMetrics } from '@/lib/admin/event-system'
import { DashboardClient } from './dashboard-client'

export default async function AdminDashboard() {
  const admin = await verifyAdmin()
  if (!admin) return null

  const initialMetrics = getAggregatedMetrics()

  return (
    <DashboardClient initialMetrics={initialMetrics} />
  )
}
