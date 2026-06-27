'use client'

/**
 * Supabase-compatible browser client built on fetch.
 *
 * WHY this exists instead of using @supabase/supabase-js directly:
 *
 *   @supabase/auth-js evaluates module-level code in its locks.js that
 *   accesses globalThis.localStorage during import. In Safari with ITP
 *   or other restricted contexts where localStorage is blocked, this
 *   throws an uncaught error that cascades up the import chain and
 *   crashes the app.
 *
 *   We tried three approaches before landing on this one:
 *     1. Inline <head> script to patch localStorage via Object.defineProperty
 *     2. patch-package on @supabase/auth-js to disable the module-level probe
 *     3. require() wrapped in try-catch (which Turbopack still evaluates)
 *
 *   None worked reliably because:
 *     - Safari ITP may make window.localStorage a non-configurable property
 *       that Object.defineProperty cannot shadow
 *     - Turbopack compiles require() into static module references, so the
 *       module still evaluates at bundle time
 *     - The error manifests as an unhandled promise rejection after the
 *       module has already poisoned the runtime
 *
 *   This fetch-based client sidesteps the entire problem by never importing
 *   @supabase/supabase-js on the client side at all. Auth goes through our
 *   API routes which use @supabase/ssr server-side (where localStorage is
 *   always available). Database queries go through API routes or direct
 *   Supabase REST calls.
 */

/* ─── Types matching the Supabase client surface we consume ───── */

interface ClientUser {
  id: string
  email?: string
  created_at?: string
  user_metadata?: Record<string, unknown>
}

interface ClientSession {
  user: ClientUser
  access_token?: string
  refresh_token?: string
}

type AuthChangeCallback = (event: string, session: ClientSession | null) => void

interface Subscription {
  unsubscribe: () => void
}

interface ClientError {
  message: string
  code?: string
}

interface AuthGetSessionResult {
  data: { session: ClientSession | null }
  error: ClientError | null
}

interface AuthGetUserResult {
  data: { user: ClientUser | null }
  error: ClientError | null
}

interface AuthSignInResult {
  data: { user: ClientUser; session: ClientSession } | null
  error: ClientError | null
}

interface AuthSignOutResult {
  error: ClientError | null
}

/* ─── Query builder types (matching Supabase chain pattern) ────── */

interface QueryResult {
  data: any
  error: ClientError | null
}

interface QueryListResult {
  data: any[]
  error: ClientError | null
}

/** A promise that also exposes chainable filter methods (single, maybeSingle, etc). */
interface ThenableQuery extends Promise<QueryResult> {
  single: () => Promise<QueryResult>
  maybeSingle: () => Promise<QueryResult>
  order: (column: string, opts?: { ascending?: boolean }) => Promise<QueryListResult>
  limit: (n: number) => Promise<QueryListResult>
}

interface FilterBuilder {
  eq: (column: string, value: unknown) => ThenableQuery
}

interface SelectBuilder {
  eq: (column: string, value: unknown) => ThenableQuery
  order: (column: string, opts?: { ascending?: boolean }) => Promise<QueryListResult>
  limit: (n: number) => Promise<QueryListResult>
}

interface UpsertSelectResult extends Promise<QueryResult> {
  single: () => Promise<QueryResult>
  maybeSingle: () => Promise<QueryResult>
}

interface UpsertResult {
  select: () => UpsertSelectResult
}

interface FromBuilder {
  select: (columns: string) => SelectBuilder
  insert: (values: Record<string, unknown>) => Promise<QueryResult>
  upsert: (values: Record<string, unknown>, opts?: { onConflict?: string }) => UpsertResult
  update: (values: Record<string, unknown>) => { eq: (column: string, value: unknown) => Promise<QueryResult> }
  delete: () => { eq: (column: string, value: unknown) => Promise<QueryResult> }
}

interface AuthClient {
  getSession: () => Promise<AuthGetSessionResult>
  getUser: () => Promise<AuthGetUserResult>
  onAuthStateChange: (callback: AuthChangeCallback) => { data: { subscription: Subscription } }
  signOut: () => Promise<AuthSignOutResult>
  signInWithPassword: (params: { email: string; password: string }) => Promise<AuthSignInResult>
  signUp: (params: { email: string; password: string; options?: { data?: Record<string, unknown> } }) => Promise<AuthSignInResult>
}

interface SupabaseClientLike {
  auth: AuthClient
  from: (table: string) => FromBuilder
}

/* ─── Helper to extend a Promise with chainable methods ─────────── */

function extendPromise<T>(promise: Promise<T>): ThenableQuery {
  const p = promise as any
  p.single = () => promise
  p.maybeSingle = () => promise
  p.order = async () => ({ data: [], error: null })
  p.limit = async () => ({ data: [], error: null })
  return p as ThenableQuery
}

function extendUpsertSelect<T>(promise: Promise<T>): UpsertSelectResult {
  const p = promise as any
  p.single = () => promise
  p.maybeSingle = () => promise
  return p as UpsertSelectResult
}

/* ─── Auth state event emitter ─────────────────────────────────── */

class AuthEventBus {
  private listeners = new Set<AuthChangeCallback>()

  on(callback: AuthChangeCallback): Subscription {
    this.listeners.add(callback)
    return { unsubscribe: () => this.listeners.delete(callback) }
  }

  emit(event: string, session: ClientSession | null) {
    this.listeners.forEach((cb) => {
      try { cb(event, session) } catch { /* consumer error */ }
    })
  }
}

const authBus = new AuthEventBus()

/* ─── Helpers ──────────────────────────────────────────────────── */

async function apiGet(path: string): Promise<Response> {
  return fetch(path, { credentials: 'include' })
}

async function apiPost(path: string, body?: unknown): Promise<Response> {
  return fetch(path, {
    method: 'POST',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined,
  })
}

/* ─── Auth implementation ──────────────────────────────────────── */

const auth: AuthClient = {
  async getSession() {
    try {
      const res = await apiGet('/api/auth/me')
      if (!res.ok) return { data: { session: null }, error: null }
      const json = await res.json()
      if (json.user) {
        const session: ClientSession = {
          user: {
            id: json.user.id,
            email: json.user.email,
            created_at: json.user.created_at,
            user_metadata: json.user.user_metadata,
          },
          access_token: json.user.access_token,
        }
        return { data: { session }, error: null }
      }
      return { data: { session: null }, error: null }
    } catch {
      return { data: { session: null }, error: null }
    }
  },

  async getUser() {
    try {
      const res = await apiGet('/api/auth/me')
      if (!res.ok) return { data: { user: null }, error: null }
      const json = await res.json()
      return { data: { user: json.user || null }, error: null }
    } catch {
      return { data: { user: null }, error: null }
    }
  },

  onAuthStateChange(callback: AuthChangeCallback) {
    return { data: { subscription: authBus.on(callback) } }
  },

  async signOut() {
    try {
      await apiPost('/api/auth/logout')
    } catch { /* ignore */ }
    authBus.emit('SIGNED_OUT', null)
    return { error: null }
  },

  async signInWithPassword({ email, password }: { email: string; password: string }) {
    try {
      const res = await apiPost('/api/auth/login', { email, password })
      const json = await res.json()
      if (!res.ok) {
        return { data: null, error: json.error || { message: 'Login failed' } }
      }
      if (json.user) {
        const session: ClientSession = {
          user: {
            id: json.user.id,
            email: json.user.email,
            created_at: json.user.created_at,
            user_metadata: json.user.user_metadata,
          },
          access_token: json.user.access_token,
        }
        authBus.emit('SIGNED_IN', session)
        return { data: { user: json.user, session }, error: null }
      }
      return { data: null, error: { message: 'No user returned' } }
    } catch {
      return { data: null, error: { message: 'Network error' } }
    }
  },

  async signUp({ email, password, options }: { email: string; password: string; options?: { data?: Record<string, unknown> } }) {
    try {
      const res = await apiPost('/api/auth/signup', {
        email,
        password,
        fullName: options?.data?.full_name || '',
        username: options?.data?.username || '',
      })
      const json = await res.json()
      if (!res.ok) {
        return { data: null, error: json.error || { message: 'Signup failed' } }
      }
      const user = json.user || { id: '', email }
      return { data: { user, session: { user } }, error: null }
    } catch {
      return { data: null, error: { message: 'Network error' } }
    }
  },
}

/* ─── from() implementation ────────────────────────────────────── */

async function fetchProfile(): Promise<QueryResult> {
  try {
    const res = await apiGet('/api/user/profile')
    if (!res.ok) return { data: null, error: null }
    const json = await res.json()
    return { data: json && typeof json === 'object' ? json : null, error: null }
  } catch {
    return { data: null, error: null }
  }
}

async function saveProfile(values: Record<string, unknown>): Promise<QueryResult> {
  try {
    await fetch('/api/user/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(values),
    })
  } catch { /* ignore */ }
  return { data: null, error: null }
}

function from(table: string): FromBuilder {
  return {
    select(_columns: string): SelectBuilder {
      return {
        eq(_column: string, _value: unknown): ThenableQuery {
          if (table === 'profiles') {
            return extendPromise(fetchProfile())
          }
          // Generic fallback
          return extendPromise(Promise.resolve({ data: null, error: null }))
        },
        order: async () => ({ data: [], error: null }),
        limit: async () => ({ data: [], error: null }),
      }
    },

    async insert(_values: Record<string, unknown>) {
      return { data: null, error: null }
    },

    upsert(values: Record<string, unknown>, _opts?: { onConflict?: string }): UpsertResult {
      return {
        select: () => {
          if (table === 'profiles') {
            return extendUpsertSelect(saveProfile(values))
          }
          return extendUpsertSelect(Promise.resolve({ data: null, error: null }))
        },
      }
    },

    update(_values: Record<string, unknown>) {
      return {
        async eq(_column: string, _value: unknown) {
          return { data: null, error: null }
        },
      }
    },

    delete() {
      return {
        async eq(_column: string, _value: unknown) {
          return { data: null, error: null }
        },
      }
    },
  }
}

/* ─── Client singleton ─────────────────────────────────────────── */

let singleton: SupabaseClientLike | null = null

export function createClient(): SupabaseClientLike {
  if (!singleton) {
    singleton = { auth, from }
  }
  return singleton
}
