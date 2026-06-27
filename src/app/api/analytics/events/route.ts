import { NextRequest, NextResponse } from 'next/server'
import { recordEvent } from '@/lib/admin/event-system'
import { applyRateLimit, RATE_LIMITS } from '@/lib/api/rate-limit'
import { pushLiveEvent } from '@/lib/admin/live-events'
import { z } from 'zod'

const trackableEventTypes = [
  'page.view', 'heartbeat', 'simulator.used',
  'roadmap.generated', 'resume.analyzed', 'goal.created',
  'onboarding.completed', 'career.clicked', 'roadmap.saved',
] as const

const eventItemSchema = z.object({
  type: z.enum(trackableEventTypes),
  metadata: z.object({}).passthrough().default({}),
})

const batchSchema = z.object({
  sessionId: z.string().min(1).max(128),
  events: z.array(eventItemSchema).min(1).max(20),
})

// Per-session rate tracking
const sessionLimits = new Map<string, { count: number; resetAt: number; lastHeartbeat: number }>()
const SESSION_MAX = 50
const SESSION_WINDOW = 60_000
const HEARTBEAT_COOLDOWN = 15_000

function checkSessionLimit(sessionId: string, types: string[]): { allowed: boolean; reason?: string } {
  const now = Date.now()
  let entry = sessionLimits.get(sessionId)

  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + SESSION_WINDOW, lastHeartbeat: 0 }
    sessionLimits.set(sessionId, entry)
  }

  const hasHeartbeat = types.includes('heartbeat')
  if (hasHeartbeat) {
    if (now - entry.lastHeartbeat < HEARTBEAT_COOLDOWN) {
      return { allowed: false, reason: 'Heartbeat too frequent' }
    }
    entry.lastHeartbeat = now
  }

  const newCount = entry.count + types.length
  if (newCount > SESSION_MAX) {
    return { allowed: false, reason: 'Session rate exceeded' }
  }

  entry.count = newCount
  return { allowed: true }
}

// Periodic cleanup of stale session entries
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of sessionLimits) {
      if (now > entry.resetAt) sessionLimits.delete(key)
    }
  }, 120_000)
}

const RATE_LIMIT = { max: 120, windowMs: 60_000, label: 'analytics' }

export async function POST(request: NextRequest) {
  const rl = applyRateLimit(request, RATE_LIMIT)
  if (rl) return rl

  try {
    const text = await request.text()
    if (text.length > 50_000) {
      return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
    }

    let body: unknown
    try { body = JSON.parse(text) } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
    }

    const parsed = batchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const { sessionId, events } = parsed.data
    const types = events.map(e => e.type)

    const sessionCheck = checkSessionLimit(sessionId, types)
    if (!sessionCheck.allowed) {
      return NextResponse.json({ error: sessionCheck.reason }, { status: 429 })
    }

    for (const event of events) {
      const full = recordEvent({
        type: event.type,
        actorId: sessionId,
        actorEmail: null,
        resourceType: 'analytics',
        resourceId: null,
        severity: 'info',
        ip: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
        userAgent: request.headers.get('user-agent') || null,
        metadata: {
          ...event.metadata,
          sessionId,
          _ua: request.headers.get('user-agent')?.slice(0, 200),
        },
        before: null,
        after: null,
      })

      pushLiveEvent(full)
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
