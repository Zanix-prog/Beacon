import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { readJSON } from './admin-storage'

export type AdminRole = 'superadmin' | 'admin' | 'viewer'

export interface AdminUser {
  userId: string
  email: string
  role: AdminRole
  addedBy: string
  addedAt: string
  lastActive: string | null
  trusted: boolean
}

export async function verifyAdmin(): Promise<AdminUser | null> {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll() { /* read-only in server context */ },
        },
      }
    )

    const { data: { user }, error } = await supabase.auth.getUser()
    if (error || !user || !user.email) return null

    const profiles = readJSON<Record<string, any>>('profiles.json', {})
    const profile = profiles[user.id]
    if (!profile || !profile.is_admin) return null

    return {
      userId: user.id,
      email: user.email,
      role: profile.admin_role || 'superadmin',
      addedBy: profile.admin_added_by || 'seed-script',
      addedAt: profile.admin_added_at || new Date().toISOString(),
      lastActive: new Date().toISOString(),
      trusted: profile.admin_trusted !== false,
    }
  } catch {
    return null
  }
}

export async function verifyAdminWithUser(): Promise<{ admin: AdminUser; userId: string } | null> {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll() { /* read-only */ },
        },
      }
    )

    const { data: { user }, error } = await supabase.auth.getUser()
    if (error || !user || !user.email) return null

    const profiles = readJSON<Record<string, any>>('profiles.json', {})
    const profile = profiles[user.id]
    if (!profile || !profile.is_admin) return null

    return {
      admin: {
        userId: user.id,
        email: user.email,
        role: profile.admin_role || 'superadmin',
        addedBy: profile.admin_added_by || 'seed-script',
        addedAt: profile.admin_added_at || new Date().toISOString(),
        lastActive: new Date().toISOString(),
        trusted: profile.admin_trusted !== false,
      },
      userId: user.id,
    }
  } catch {
    return null
  }
}
