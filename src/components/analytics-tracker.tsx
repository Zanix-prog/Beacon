'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

const SESSION_KEY = 'beacon_session_id'
const HEARTBEAT_ACTIVE = 18000
const HEARTBEAT_BG = 60000

function getSessionId(): string {
  try {
    let id = localStorage.getItem(SESSION_KEY)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(SESSION_KEY, id)
    }
    return id
  } catch {
    return crypto.randomUUID()
  }
}

function isInternalRoute(path: string): boolean {
  return path.startsWith('/internal/') || path.startsWith('/api/') || path.startsWith('/admin')
}

function compressEvents(events: Array<{ type: string; metadata?: Record<string, unknown> }>) {
  const compressed: typeof events = []
  let lastHeartbeatIdx = -1

  for (const e of events) {
    if (e.type === 'heartbeat') {
      if (lastHeartbeatIdx >= 0 && !e.metadata?.state) {
        continue
      }
      lastHeartbeatIdx = compressed.length
    } else if (e.type === 'page.view') {
      const prev = compressed[compressed.length - 1]
      if (prev && prev.type === 'page.view' && prev.metadata?.path === e.metadata?.path) {
        continue
      }
    }
    compressed.push(e)
  }

  return compressed
}

interface EventBatch {
  sessionId: string
  events: Array<{ type: string; metadata?: Record<string, unknown> }>
}

let pendingBatch: EventBatch | null = null
let flushTimer: ReturnType<typeof setTimeout> | null = null

function flush() {
  if (!pendingBatch || pendingBatch.events.length === 0) return

  pendingBatch.events = compressEvents(pendingBatch.events)
  if (pendingBatch.events.length === 0) {
    pendingBatch = null
    return
  }

  const batch = pendingBatch
  pendingBatch = null
  flushTimer = null

  fetch('/api/analytics/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(batch),
    keepalive: true,
  }).catch(() => {})
}

function queueEvent(type: string, metadata?: Record<string, unknown>) {
  if (!pendingBatch) {
    const sessionId = getSessionId()
    pendingBatch = { sessionId, events: [] }
  }
  pendingBatch.events.push({ type, metadata })
  if (flushTimer) clearTimeout(flushTimer)
  flushTimer = setTimeout(flush, 2000)
}

export function trackAnalyticsEvent(type: string, metadata?: Record<string, unknown>) {
  queueEvent(type, metadata)
}

export function AnalyticsTracker() {
  const pathname = usePathname()
  const prevPath = useRef(pathname)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const hiddenRef = useRef(false)

  useEffect(() => {
    if (isInternalRoute(pathname)) return

    const onVisibility = () => {
      if (document.hidden) {
        hiddenRef.current = true
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
        }
      } else {
        hiddenRef.current = false
        queueEvent('heartbeat', { t: Date.now(), state: 'resume' })
        if (!intervalRef.current) {
          intervalRef.current = setInterval(() => {
            queueEvent('heartbeat', { t: Date.now(), state: 'active' })
          }, HEARTBEAT_ACTIVE)
        }
      }
    }

    document.addEventListener('visibilitychange', onVisibility)

    intervalRef.current = setInterval(() => {
      queueEvent('heartbeat', { t: Date.now(), state: hiddenRef.current ? 'background' : 'active' })
    }, hiddenRef.current ? HEARTBEAT_BG : HEARTBEAT_ACTIVE)

    const checkPath = () => {
      const current = window.location.pathname
      if (current !== prevPath.current) {
        prevPath.current = current
        queueEvent('page.view', { path: current })
      }
    }

    queueEvent('page.view', { path: pathname })

    const origPushState = history.pushState.bind(history)
    history.pushState = (...args: Parameters<typeof history.pushState>) => {
      origPushState.apply(history, args)
      checkPath()
    }
    window.addEventListener('popstate', checkPath)

    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      if (intervalRef.current) clearInterval(intervalRef.current)
      history.pushState = origPushState
      window.removeEventListener('popstate', checkPath)
      flush()
    }
  }, [pathname])

  return null
}
