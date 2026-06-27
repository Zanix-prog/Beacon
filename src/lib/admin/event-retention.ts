import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'

const DATA_DIR = process.env.VERCEL ? '/tmp/.beacon-data' : path.join(process.cwd(), '.beacon-data')
const SYSTEM_DIR = path.join(DATA_DIR, 'system')
const ARCHIVE_DIR = path.join(DATA_DIR, 'archive')

const EVENTS_FILE = 'events.jsonl'
const RETENTION_DAYS = 30

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

function getDateStr(ts?: number): string {
  const d = ts ? new Date(ts) : new Date()
  return d.toISOString().split('T')[0]
}

export function rotateEvents(): string | null {
  ensureDir(ARCHIVE_DIR)

  const eventsPath = path.join(SYSTEM_DIR, EVENTS_FILE)
  if (!fs.existsSync(eventsPath)) return null

  const stats = fs.statSync(eventsPath)
  const fileDate = getDateStr(stats.mtimeMs)
  const today = getDateStr()

  if (fileDate === today) return null

  const archiveName = `events-${fileDate}.jsonl`
  const archivePath = path.join(ARCHIVE_DIR, archiveName)

  if (fs.existsSync(archivePath)) {
    const archiveStats = fs.statSync(archivePath)
    if (archiveStats.size > 0) return archiveName
  }

  fs.copyFileSync(eventsPath, archivePath)
  fs.writeFileSync(eventsPath, '', 'utf-8')

  return archiveName
}

export function pruneArchives(retentionDays = RETENTION_DAYS): number {
  ensureDir(ARCHIVE_DIR)
  const cutoff = Date.now() - retentionDays * 86400000
  let removed = 0

  const files = fs.readdirSync(ARCHIVE_DIR)
  for (const file of files) {
    if (!file.startsWith('events-') || !file.endsWith('.jsonl')) continue
    const filePath = path.join(ARCHIVE_DIR, file)
    const stats = fs.statSync(filePath)
    if (stats.mtimeMs < cutoff) {
      fs.unlinkSync(filePath)
      removed++
    }
  }

  return removed
}

export function getArchiveStats(): {
  currentSize: string
  archives: { name: string; size: string; date: string }[]
  totalArchives: number
  totalArchivedSize: string
} {
  ensureDir(SYSTEM_DIR)
  ensureDir(ARCHIVE_DIR)

  const eventsPath = path.join(SYSTEM_DIR, EVENTS_FILE)
  const currentSize = fs.existsSync(eventsPath)
    ? formatBytes(fs.statSync(eventsPath).size)
    : '0 B'

  const archives = fs.readdirSync(ARCHIVE_DIR)
    .filter(f => f.startsWith('events-') && f.endsWith('.jsonl'))
    .map(f => {
      const fp = path.join(ARCHIVE_DIR, f)
      const stats = fs.statSync(fp)
      return {
        name: f,
        size: formatBytes(stats.size),
        date: f.replace('events-', '').replace('.jsonl', ''),
      }
    })
    .sort((a, b) => b.date.localeCompare(a.date))

  const totalSize = archives.reduce((sum, a) => {
    const fp = path.join(ARCHIVE_DIR, a.name)
    return sum + (fs.existsSync(fp) ? fs.statSync(fp).size : 0)
  }, 0)

  return {
    currentSize,
    archives: archives.slice(0, 90),
    totalArchives: archives.length,
    totalArchivedSize: formatBytes(totalSize),
  }
}

export function compressArchive(fileName: string): boolean {
  const filePath = path.join(ARCHIVE_DIR, fileName)
  if (!fs.existsSync(filePath)) return false

  try {
    execSync(`gzip "${filePath}"`, { stdio: 'pipe', timeout: 30000 })
    return true
  } catch {
    return false
  }
}

export function compressOldArchives(daysOld = 7): number {
  ensureDir(ARCHIVE_DIR)
  const cutoff = Date.now() - daysOld * 86400000
  let compressed = 0

  const files = fs.readdirSync(ARCHIVE_DIR)
  for (const file of files) {
    if (!file.endsWith('.jsonl')) continue
    const filePath = path.join(ARCHIVE_DIR, file)
    const stats = fs.statSync(filePath)
    if (stats.mtimeMs < cutoff) {
      if (compressArchive(file)) compressed++
    }
  }

  return compressed
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}
