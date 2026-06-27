'use client'

import { useState, useEffect, useCallback, useRef, startTransition } from 'react'
import { useAuth } from './useAuth'

export function useProgress() {
  const { user } = useAuth()
  const [progress, setProgress] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const safeSetProgress = useCallback((p: any) => {
    startTransition(() => { if (mounted.current) setProgress(p) })
  }, [])
  const safeSetLoading = useCallback((l: boolean) => {
    startTransition(() => { if (mounted.current) setLoading(l) })
  }, [])

  const fetchProgress = useCallback(async () => {
    if (!user) {
      safeSetProgress(null)
      safeSetLoading(false)
      return
    }
    try {
      const res = await fetch('/api/user/progress')
      if (res.ok) {
        const data = await res.json()
        safeSetProgress(data)
      }
    } catch {}
    safeSetLoading(false)
  }, [user, safeSetProgress, safeSetLoading])

  useEffect(() => {
    let cancelled = false
    fetchProgress().then(() => { if (cancelled) return })
    return () => { cancelled = true }
  }, [fetchProgress])

  const updateProgress = useCallback(async (updates: any) => {
    try {
      const res = await fetch('/api/user/progress', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (res.ok) {
        const data = await res.json()
        safeSetProgress(data)
        return data
      }
    } catch {}
    return null
  }, [safeSetProgress])

  return { progress, loading, updateProgress, refetch: fetchProgress }
}
