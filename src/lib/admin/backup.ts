import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'

const DATA_DIR = process.env.VERCEL ? '/tmp/.beacon-data' : path.join(process.cwd(), '.beacon-data')
const BACKUP_DIR = path.join(process.cwd(), '.beacon-backups')

const MAX_BACKUPS = 14

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

function getTimestamp(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const h = String(now.getHours()).padStart(2, '0')
  const mi = String(now.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d}_${h}${mi}`
}

export function createBackup(): { path: string; size: string; timestamp: string } | null {
  ensureDir(BACKUP_DIR)

  if (!fs.existsSync(DATA_DIR)) return null

  const timestamp = getTimestamp()
  const backupName = `beacon-data-${timestamp}.tar.gz`
  const backupPath = path.join(BACKUP_DIR, backupName)

  try {
    const cmd = `tar -czf "${backupPath}" -C "${path.dirname(DATA_DIR)}" "${path.basename(DATA_DIR)}"`
    execSync(cmd, { stdio: 'pipe', timeout: 60000 } as any)

    const size = formatBytes(fs.statSync(backupPath).size)
    return { path: backupPath, size, timestamp }
  } catch {
    return null
  }
}

export function getBackups(): { name: string; size: string; date: string }[] {
  ensureDir(BACKUP_DIR)

  return fs.readdirSync(BACKUP_DIR)
    .filter(f => f.startsWith('beacon-data-') && f.endsWith('.tar.gz'))
    .map(f => {
      const fp = path.join(BACKUP_DIR, f)
      const stats = fs.statSync(fp)
      const datePart = f.replace('beacon-data-', '').replace('.tar.gz', '')
      return { name: f, size: formatBytes(stats.size), date: datePart.replace('_', ' ') }
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function pruneBackups(maxKeep = MAX_BACKUPS): number {
  const backups = getBackups()
  if (backups.length <= maxKeep) return 0

  let removed = 0
  for (let i = maxKeep; i < backups.length; i++) {
    const fp = path.join(BACKUP_DIR, backups[i].name)
    try {
      fs.unlinkSync(fp)
      removed++
    } catch {}
  }
  return removed
}

export function getBackupStats(): {
  lastBackup: string | null
  totalBackups: number
  totalSize: string
  backups: { name: string; size: string; date: string }[]
} {
  const backups = getBackups()
  const totalSize = backups.reduce((sum, b) => {
    const fp = path.join(BACKUP_DIR, b.name)
    return sum + (fs.existsSync(fp) ? fs.statSync(fp).size : 0)
  }, 0)

  return {
    lastBackup: backups.length > 0 ? backups[0].date : null,
    totalBackups: backups.length,
    totalSize: formatBytes(totalSize),
    backups,
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}
