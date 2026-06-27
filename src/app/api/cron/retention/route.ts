import { NextRequest, NextResponse } from 'next/server'
import { rotateEvents, pruneArchives, compressOldArchives, getArchiveStats } from '@/lib/admin/event-retention'
import { createBackup, pruneBackups, getBackupStats } from '@/lib/admin/backup'

export async function GET(request: NextRequest) {
  const auth = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && auth !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const rotated = rotateEvents()
  const pruned = pruneArchives(30)
  const compressed = compressOldArchives(7)
  const archiveStats = getArchiveStats()

  const backup = createBackup()
  const backupsPruned = pruneBackups(14)
  const backupStats = getBackupStats()

  return NextResponse.json({
    ok: true,
    rotated: rotated || 'none',
    archivesPruned: pruned,
    archivesCompressed: compressed,
    archiveStats,
    backup: backup || null,
    backupsPruned,
    backupStats,
  })
}
