/**
 * Simple in-memory cache with TTL for expensive computations.
 * Keyed by a string derived from function arguments.
 */

interface CacheEntry<T> {
  value: T
  expiresAt: number
}

const store = new Map<string, CacheEntry<unknown>>()

// Periodic cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of store) {
      if (now > entry.expiresAt) store.delete(key)
    }
  }, 300_000)
}

/**
 * Generate a stable cache key from any set of arguments.
 * Uses JSON.stringify for simple types, handles objects deterministically.
 */
function cacheKey(...args: unknown[]): string {
  return args
    .map((arg) => {
      if (typeof arg === 'string') return arg
      if (typeof arg === 'number' || typeof arg === 'boolean') return String(arg)
      if (Array.isArray(arg)) return `[${arg.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).sort().join(',')}]`
      if (arg === null) return 'null'
      if (arg === undefined) return 'undefined'
      if (typeof arg === 'object') {
        // Sort object keys for deterministic ordering
        const obj = arg as Record<string, unknown>
        return `{${Object.keys(obj).sort().map((k) => `${k}:${cacheKey(obj[k])}`).join(',')}}`
      }
      return JSON.stringify(arg)
    })
    .join('|')
}

/**
 * Memoize an async function with TTL cache.
 * Returns cached value if available and not expired.
 */
export function memoize<T>(
  fn: (...args: unknown[]) => T,
  ttlMs = 60_000
): (...args: unknown[]) => T {
  return (...args: unknown[]): T => {
    const key = `memo:${fn.name}:${cacheKey(...args)}`
    const now = Date.now()
    const cached = store.get(key) as CacheEntry<T> | undefined

    if (cached && now < cached.expiresAt) {
      return cached.value
    }

    const value = fn(...args)
    store.set(key, { value, expiresAt: now + ttlMs })
    return value
  }
}

/**
 * Memoize a synchronous function with TTL cache.
 */
export function memoizeSync<T>(
  fn: (...args: unknown[]) => T,
  ttlMs = 60_000
): (...args: unknown[]) => T {
  return (...args: unknown[]): T => {
    const key = `memo:${fn.name}:${cacheKey(...args)}`
    const now = Date.now()
    const cached = store.get(key) as CacheEntry<T> | undefined

    if (cached && now < cached.expiresAt) {
      return cached.value
    }

    const value = fn(...args)
    store.set(key, { value, expiresAt: now + ttlMs })
    return value
  }
}

/**
 * Clear the entire cache or entries matching a prefix.
 */
export function clearCache(prefix?: string): void {
  if (!prefix) {
    store.clear()
    return
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key)
  }
}

/**
 * Get cache size for monitoring.
 */
export function cacheSize(): number {
  return store.size
}
