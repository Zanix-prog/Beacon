'use client'

import { useState, useEffect, createContext, useContext, useCallback, useRef, startTransition } from 'react'
import { createClient } from '@/lib/supabase/client'

interface AuthUser {
  id: string
  email?: string
  created_at?: string
  user_metadata?: Record<string, any>
}

interface AuthSession {
  user: AuthUser
  access_token?: string
}

interface AuthContextType {
  user: AuthUser | null
  profile: { full_name: string; username: string } | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<{ full_name: string; username: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = useRef(createClient()).current

  // Guard against infinite re-render loops (React #310)
  const renderCount = useRef(0)
  renderCount.current++
  if (renderCount.current > 15) {
    // An infinite loop is happening. Break it by rendering fallback
    // and resetting so it can recover on next React commit.
    renderCount.current = 0
    throw new Error('[Auth] Render loop detected — resetting...')
  }

  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const safeSetUser = useCallback((u: typeof user) => {
    startTransition(() => { if (mounted.current) setUser(u) })
  }, [])
  const safeSetProfile = useCallback((p: typeof profile) => {
    startTransition(() => { if (mounted.current) setProfile(p) })
  }, [])
  const safeSetLoading = useCallback((l: boolean) => {
    startTransition(() => { if (mounted.current) setLoading(l) })
  }, [])

  const fetchProfile = useCallback(async (userId: string, userEmail?: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, username')
        .eq('id', userId)
        .maybeSingle()
      if (!error && data) {
        safeSetProfile(data)
      } else if (!error && !data) {
        safeSetProfile({ full_name: '', username: '' })
        supabase.from('profiles').upsert({
          id: userId,
          email: userEmail || '',
          full_name: '',
          username: '',
          updated_at: new Date().toISOString(),
        }).select().then(() => {}, () => {})
      } else if (error && error.code === 'PGRST116') {
        safeSetProfile({ full_name: '', username: '' })
      } else if (error) {
        console.warn('[Auth] Profile fetch error:', error.message)
        safeSetProfile({ full_name: '', username: '' })
      }
    } catch {
      safeSetProfile({ full_name: '', username: '' })
    }
  }, [supabase, safeSetProfile])

  useEffect(() => {
    let cancelled = false

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: string, session: AuthSession | null) => {
      if (cancelled) return
      if (session?.user) {
        safeSetUser(session.user)
        fetchProfile(session.user.id, session.user.email || undefined).finally(() => {
          if (!cancelled) safeSetLoading(false)
        })
      } else {
        safeSetUser(null)
        safeSetProfile(null)
        safeSetLoading(false)
      }
    })

    supabase.auth.getSession().then((result: { data: { session: AuthSession | null } }) => {
      if (cancelled) return
      const session = result.data.session
      if (session?.user) {
        safeSetUser(session.user)
        fetchProfile(session.user.id, session.user.email || undefined).finally(() => {
          if (!cancelled) safeSetLoading(false)
        })
      } else {
        safeSetLoading(false)
      }
    })

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [supabase, fetchProfile, safeSetUser, safeSetProfile, safeSetLoading])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    safeSetUser(null)
    safeSetProfile(null)
    window.location.href = '/'
  }, [supabase, safeSetUser, safeSetProfile])

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

export function useProfile() {
  const [loading, setLoading] = useState(false)

  const createProfile = async (profileData: any) => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return { data: null, error: 'Not authenticated' }

      const { data, error } = await supabase
        .from('profiles')
        .upsert({ id: user.id, ...profileData, updated_at: new Date().toISOString() })
        .select()
        .single()

      return { data, error: error?.message || null }
    } catch {
      return { data: null, error: 'Failed to save profile' }
    } finally {
      setLoading(false)
    }
  }

  return { createProfile, loading }
}
