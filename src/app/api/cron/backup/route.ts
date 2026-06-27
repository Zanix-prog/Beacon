import { NextRequest, NextResponse } from 'next/server'
import { createBackup, pruneBackups, getBackupStats } from '@/lib/admin/backup'

export async function GET(request: NextRequest) {
  const auth = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && auth !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const backup = createBackup()
  const pruned = pruneBackups(14)
  const stats = getBackupStats()

  return NextResponse.json({
    ok: true,
    backup: backup || null,
    oldBackupsPruned: pruned,
    stats,
  })
}
