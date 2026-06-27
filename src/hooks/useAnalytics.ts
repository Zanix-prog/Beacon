'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

const HEARTBEAT_INTERVAL = 30000

type TrackableEvent =
  | 'page.view'
  | 'heartbeat'
  | 'simulator.used'
  | 'roadmap.generated'
  | 'resume.analyzed'
  | 'goal.created'
  | 'onboarding.completed'

let pendingEvents: Array<{ type: TrackableEvent; metadata?: Record<string, unknown> }> = []
let flushTimer: ReturnType<typeof setTimeout> | null = null

function flush() {
  if (pendingEvents.length === 0) return
  const batch = pendingEvents.splice(0, pendingEvents.length)
  const payload = batch.map(e => ({
    type: e.type,
    metadata: e.metadata || {},
  }))
  fetch('/api/analytics/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ events: payload }),
    keepalive: true,
  }).catch(() => {})
  if (flushTimer) clearTimeout(flushTimer)
  flushTimer = null
}

function scheduleFlush() {
  if (flushTimer) clearTimeout(flushTimer)
  flushTimer = setTimeout(flush, 2000)
}

export function trackEvent(type: TrackableEvent, metadata?: Record<string, unknown>) {
  pendingEvents.push({ type, metadata })
  scheduleFlush()
}

export function usePageView() {
  const pathname = usePathname()
  const lastPath = useRef(pathname)

  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    trackEvent('page.view', { path: pathname })
  }, [pathname])
}

export function useHeartbeat() {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      trackEvent('heartbeat', { t: Date.now() })
    }, HEARTBEAT_INTERVAL)

    trackEvent('heartbeat', { t: Date.now() })

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      flush()
    }
  }, [])
}

export function useAnalytics() {
  usePageView()
  useHeartbeat()
}

export function flushAnalytics() {
  flush()
}
