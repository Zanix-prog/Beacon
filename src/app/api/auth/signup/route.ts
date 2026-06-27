import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { signupApiSchema, validateJson } from '@/lib/api/validation'
import { applyRateLimit, RATE_LIMITS } from '@/lib/api/rate-limit'

export async function POST(request: Request) {
  const rateLimitResponse = applyRateLimit(request, RATE_LIMITS.auth)
  if (rateLimitResponse) return rateLimitResponse

  try {
    const json = await request.json()
    const { data, error: validationError } = validateJson(json, signupApiSchema)
    if (validationError) return validationError

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => [],
          setAll: () => {},
        },
      }
    )

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.fullName, username: data.username },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://beaconcareer.vercel.app'}/auth/callback`,
      },
    })

    if (error) {
      return NextResponse.json({ error: 'Failed to create account' }, { status: 400 })
    }

    // Use service_role client for profile upsert to bypass RLS
    // (the anon client has no session during signup, so RLS would reject it)
    if (authData.user && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const adminClient = createServiceClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY
      )
      await adminClient.from('profiles').upsert({
        id: authData.user.id,
        email: data.email,
        full_name: data.fullName,
        username: data.username,
        updated_at: new Date().toISOString(),
      })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to create account' }, { status: 400 })
  }
}
