import { verifyAdmin } from '@/lib/admin/admin-auth'
import { getLiveSessions } from '@/lib/admin/live-events'
import { AnalyticsClient } from './analytics-client'

export default async function AnalyticsPage() {
  const admin = await verifyAdmin()
  if (!admin) return null

  const data = getLiveSessions()

  return (
    <AnalyticsClient
      initialData={data}
      refreshInterval={15000}
    />
  )
}
