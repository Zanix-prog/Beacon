import type { SystemEvent } from './types'
import { rotateEvents, pruneArchives, compressOldArchives } from './event-retention'

const CACHE_DURATION = 120_000

interface LiveSession {
  sessionId: string
  lastSeen: number
  firstSeen: number
  page: string
  path: string
  ua: string
  events: string[]
}

const sessions = new Map<string, LiveSession>()
const recentEvents: SystemEvent[] = []
let lastFlush = Date.now()
let pruneTimer: ReturnType<typeof setInterval> | null = null

if (typeof setInterval !== 'undefined' && !pruneTimer) {
  pruneTimer = setInterval(() => {
    const cutoff = Date.now() - CACHE_DURATION
    for (const [id, s] of sessions) {
      if (s.lastSeen < cutoff) sessions.delete(id)
    }
    const eventCutoff = Date.now() - 300000
    while (recentEvents.length > 0 && recentEvents[0].timestamp < eventCutoff) {
      recentEvents.shift()
    }

    // Rotate events file daily and clean old archives
    try {
      rotateEvents()
      pruneArchives(30)
      compressOldArchives(7)
    } catch {
      // Retention cleanup should never crash
    }
  }, 3_600_000)
}

export function pushLiveEvent(event: SystemEvent) {
  const sessionId = (event.metadata?.sessionId as string) || event.actorId || 'unknown'

  let session = sessions.get(sessionId)
  if (!session) {
    session = {
      sessionId,
      lastSeen: event.timestamp,
      firstSeen: event.timestamp,
      page: (event.metadata?.path as string) || '/',
      path: (event.metadata?.path as string) || '/',
      ua: event.userAgent || '',
      events: [],
    }
    sessions.set(sessionId, session)
  }

  session.lastSeen = event.timestamp
  if (event.metadata?.path) {
    session.path = event.metadata.path as string
    session.page = event.metadata.path as string
  }

  session.events.push(event.type)
  if (session.events.length > 50) session.events.shift()

  recentEvents.push(event)
  if (recentEvents.length > 500) recentEvents.splice(0, 100)
}

export function getLiveSessions() {
  const now = Date.now()
  const fiveMinAgo = now - 300000
  const twoMinAgo = now - 120000

  const live: LiveSession[] = []
  const active: LiveSession[] = []
  const engaged: LiveSession[] = []

  for (const s of sessions.values()) {
    if (s.lastSeen < fiveMinAgo) continue

    const engagedTypes = ['roadmap.generated', 'simulator.used', 'career.clicked', 'roadmap.saved']
    const isEngaged = s.events.some(t => engagedTypes.includes(t))

    if (s.lastSeen > twoMinAgo) {
      active.push(s)
      if (isEngaged) engaged.push(s)
    }
    live.push(s)
  }

  const pageViews = recentEvents.filter(e => e.type === 'page.view')
  const pageCounts: Record<string, number> = {}
  for (const pv of pageViews) {
    const path = (pv.metadata?.path as string) || '/'
    pageCounts[path] = (pageCounts[path] || 0) + 1
  }

  const featureCounts: Record<string, number> = {}
  for (const e of recentEvents) {
    if (['simulator.used', 'roadmap.generated', 'roadmap.saved', 'career.clicked'].includes(e.type)) {
      featureCounts[e.type] = (featureCounts[e.type] || 0) + 1
    }
  }

  const topFeatures = [
    { key: 'simulator.used', label: 'Simulator Used' },
    { key: 'roadmap.generated', label: 'Roadmaps Generated' },
    { key: 'roadmap.saved', label: 'Roadmaps Saved' },
    { key: 'career.clicked', label: 'Career Clicks' },
  ].map(f => ({
    label: f.label,
    count: featureCounts[f.key] || 0,
  }))

  const engagedEvents = recentEvents.filter(e =>
    ['roadmap.generated', 'simulator.used', 'career.clicked', 'roadmap.saved'].includes(e.type)
  )

  return {
    liveUsers: live.length,
    activeUsers: active.length,
    engagedUsers: engaged.length,
    activePages: Object.entries(pageCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([page, count]) => ({ page, count })),
    topFeatures,
    engagedEventsCount: engagedEvents.length,
    recentEvents: recentEvents
      .slice()
      .reverse()
      .slice(0, 25)
      .map(e => ({
        id: e.id,
        type: e.type,
        timestamp: e.timestamp,
        sessionId: (e.metadata?.sessionId as string) || e.actorId || '-',
        metadata: e.metadata,
      })),
  }
}
