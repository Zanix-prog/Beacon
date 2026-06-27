import { verifyAdmin } from '@/lib/admin/admin-auth'
import { getAuditLogs } from '@/lib/admin/audit-logger'
import { SecurityClient } from './security-client'

export default async function SecurityPage() {
  const admin = await verifyAdmin()
  if (!admin) return null

  const audit = getAuditLogs({ action: 'system.anomaly', limit: 50 })
  const loginFailed = getAuditLogs({ action: 'user.login.failed', limit: 50 })

  return (
    <SecurityClient
      suspiciousCount={audit.total}
      failedLogins={loginFailed.total}
      suspiciousLogs={audit.logs}
      failedLoginLogs={loginFailed.logs}
    />
  )
}
