import fs from 'fs'
import path from 'path'
import { type SystemEvent, type EventType, type Severity } from './types'

const DATA_DIR = process.env.VERCEL ? '/tmp/.beacon-data' : path.join(process.cwd(), '.beacon-data')
const EVENTS_FILE = 'system/events.jsonl'

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

function atomicWrite(filePath: string, data: string) {
  ensureDir(path.dirname(filePath))
  const tmpPath = filePath + '.tmp'
  fs.writeFileSync(tmpPath, data, 'utf-8')
  fs.renameSync(tmpPath, filePath)
}

function appendToFile(filePath: string, line: string) {
  ensureDir(path.dirname(filePath))
  fs.appendFileSync(filePath, line + '\n', 'utf-8')
}

function readLines(filePath: string): string[] {
  try {
    if (!fs.existsSync(filePath)) return []
    const raw = fs.readFileSync(filePath, 'utf-8')
    return raw.split('\n').filter(l => l.trim())
  } catch { return [] }
}

export function recordEvent(event: Omit<SystemEvent, 'id' | 'timestamp'>): SystemEvent {
  const full: SystemEvent = {
    ...event,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  }

  try {
    const line = JSON.stringify(full)
    appendToFile(path.join(DATA_DIR, EVENTS_FILE), line)
  } catch {
    // Silently skip — event recording should never crash the caller
  }

  return full
}

export function queryEvents(options: {
  types?: EventType[]
  actorId?: string
  resourceType?: string
  resourceId?: string
  severity?: Severity
  since?: number
  until?: number
  limit?: number
  offset?: number
  search?: string
}): { events: SystemEvent[]; total: number } {
  try {
    let events = readLines(path.join(DATA_DIR, EVENTS_FILE)).map(l => JSON.parse(l) as SystemEvent)

    if (options.types && options.types.length > 0) {
      events = events.filter(e => options.types!.includes(e.type))
    }
    if (options.actorId) {
      events = events.filter(e => e.actorId === options.actorId)
    }
    if (options.resourceType) {
      events = events.filter(e => e.resourceType === options.resourceType)
    }
    if (options.resourceId) {
      events = events.filter(e => e.resourceId === options.resourceId)
    }
    if (options.severity) {
      events = events.filter(e => e.severity === options.severity)
    }
    if (options.since) {
      events = events.filter(e => e.timestamp >= options.since!)
    }
    if (options.until) {
      events = events.filter(e => e.timestamp <= options.until!)
    }
    if (options.search) {
      const q = options.search.toLowerCase()
      events = events.filter(e =>
        e.actorEmail?.toLowerCase().includes(q) ||
        e.type.toLowerCase().includes(q) ||
        e.resourceId?.toLowerCase().includes(q) ||
        JSON.stringify(e.metadata).toLowerCase().includes(q)
      )
    }

    events.sort((a, b) => b.timestamp - a.timestamp)

    const total = events.length
    const offset = options.offset || 0
    const limit = options.limit || 50

    return { events: events.slice(offset, offset + limit), total }
  } catch {
    return { events: [], total: 0 }
  }
}

export function getAggregatedMetrics() {
  const events = readLines(path.join(DATA_DIR, EVENTS_FILE))
    .map(l => JSON.parse(l) as SystemEvent)

  const now = Date.now()
  const last24h = now - 86400000
  const last7d = now - 604800000

  const recent = events.filter(e => e.timestamp > last24h)

  return {
    totalEvents: events.length,
    events24h: recent.length,
    events7d: events.filter(e => e.timestamp > last7d).length,
    activeUsers24h: new Set(recent.filter(e => e.type === 'user.login').map(e => e.actorId)).size,
    signups24h: recent.filter(e => e.type === 'user.signup').length,
    signups7d: events.filter(e => e.type === 'user.signup' && e.timestamp > last7d).length,
    errors24h: recent.filter(e => e.severity === 'critical' || e.severity === 'high').length,
    bugReports24h: recent.filter(e => e.type === 'bug.reported').length,
    bugResolved24h: recent.filter(e => e.type === 'bug.status_changed' && e.metadata?.to === 'closed').length,
    adminActions24h: recent.filter(e => e.type === 'admin.action').length,
    avgActionsPerUser: (() => {
      const actorCount = new Set(events.map(e => e.actorId)).size
      return actorCount > 0 ? (events.length / actorCount).toFixed(1) : '0'
    })(),
    topEventTypes: (() => {
      const counts: Record<string, number> = {}
      recent.forEach(e => { counts[e.type] = (counts[e.type] || 0) + 1 })
      return Object.entries(counts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([type, count]) => ({ type, count }))
    })(),
  }
}

export function getUserTimeline(userId: string, limit = 20) {
  return queryEvents({ actorId: userId, limit })
}

export function exportEvents(format: 'json' | 'jsonl' = 'jsonl'): string {
  const lines = readLines(path.join(DATA_DIR, EVENTS_FILE))
  if (format === 'jsonl') return lines.join('\n')
  return JSON.stringify(lines.map(l => JSON.parse(l)), null, 2)
}

export function getEventBreakdown(since: number): Record<string, number> {
  const events = readLines(path.join(DATA_DIR, EVENTS_FILE))
    .map(l => JSON.parse(l) as SystemEvent)
    .filter(e => e.timestamp > since)

  const counts: Record<string, number> = {}
  events.forEach(e => { counts[e.type] = (counts[e.type] || 0) + 1 })
  return counts
}

export function getLiveAnalytics() {
  const now = Date.now()
  const fiveMinAgo = now - 300000
  const oneHourAgo = now - 3600000
  const todayStart = now - 86400000

  const allEvents = readLines(path.join(DATA_DIR, EVENTS_FILE))
    .map(l => JSON.parse(l) as SystemEvent)

  const recentEvents = allEvents.filter(e => e.timestamp > todayStart)
  const lastHour = allEvents.filter(e => e.timestamp > oneHourAgo)

  const liveHeartbeats = allEvents.filter(
    e => e.type === 'heartbeat' && e.timestamp > fiveMinAgo
  )
  const liveUsers = new Map<string, { lastSeen: number; page: string; ua: string }>()
  for (const hb of liveHeartbeats) {
    const key = hb.ip || hb.actorId || 'unknown'
    liveUsers.set(key, {
      lastSeen: hb.timestamp,
      page: (hb.metadata?.path as string) || (hb.metadata?._path as string) || 'unknown',
      ua: (hb.metadata?._ua as string) || '',
    })
  }

  const pageViews = lastHour.filter(e => e.type === 'page.view')
  const pageCounts: Record<string, number> = {}
  for (const pv of pageViews) {
    const path = (pv.metadata?.path as string) || '/'
    pageCounts[path] = (pageCounts[path] || 0) + 1
  }

  const eventTypeCounts: Record<string, number> = {}
  for (const e of recentEvents) {
    eventTypeCounts[e.type] = (eventTypeCounts[e.type] || 0) + 1
  }

  return {
    liveUsers: liveUsers.size,
    activePages: Object.entries(pageCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([page, count]) => ({ page, count })),
    eventsToday: recentEvents.length,
    eventsLastHour: lastHour.length,
    eventTypeCounts: Object.entries(eventTypeCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([type, count]) => ({ type, count })),
    recentEvents: allEvents
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 20)
      .map(e => ({
        id: e.id,
        type: e.type,
        timestamp: e.timestamp,
        ip: e.ip,
        metadata: e.metadata,
      })),
  }
}
