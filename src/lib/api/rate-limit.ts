interface RateLimitEntry {
  count: number
  resetAt: number
}

const store = new Map<string, RateLimitEntry>()

if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of store) {
      if (now > entry.resetAt) store.delete(key)
    }
  }, 60_000)
}

export interface RateLimitOptions {
  max: number
  windowMs: number
  label?: string
}

const DEFAULT_OPTIONS: RateLimitOptions = {
  max: 20,
  windowMs: 60_000,
}

export function checkRateLimit(
  key: string,
  options: Partial<RateLimitOptions> = {}
): { allowed: boolean; remaining: number; resetAt: number } {
  const opts = { ...DEFAULT_OPTIONS, ...options }
  const now = Date.now()
  const entry = store.get(key)

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + opts.windowMs })
    return { allowed: true, remaining: opts.max - 1, resetAt: now + opts.windowMs }
  }

  if (entry.count >= opts.max) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt }
  }

  entry.count++
  return { allowed: true, remaining: opts.max - entry.count, resetAt: entry.resetAt }
}

export function getRateLimitKey(request: Request, suffix = ''): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const ip = forwarded?.split(',')[0]?.trim() || realIp || '127.0.0.1'
  return suffix ? `${ip}:${suffix}` : ip
}

export const RATE_LIMITS = {
  auth: { max: 5, windowMs: 15 * 60 * 1000, label: 'auth' },
  admin: { max: 30, windowMs: 60_000, label: 'admin' },
  resume: { max: 5, windowMs: 60_000, label: 'resume' },
  recommendation: { max: 20, windowMs: 60_000, label: 'recommendation' },
  default: { max: 60, windowMs: 60_000, label: 'default' },
} as const

export function applyRateLimit(
  request: Request,
  options: Partial<RateLimitOptions> = {}
): Response | null {
  const key = getRateLimitKey(request, options.label || 'default')
  const result = checkRateLimit(key, options)

  if (!result.allowed) {
    return new Response(
      JSON.stringify({ error: 'Too many requests. Please try again later.' }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(Math.ceil((result.resetAt - Date.now()) / 1000)),
          'X-RateLimit-Remaining': '0',
        },
      }
    )
  }

  return null
}
