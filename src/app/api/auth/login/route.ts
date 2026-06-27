import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { loginApiSchema, validateJson } from '@/lib/api/validation'
import { applyRateLimit, RATE_LIMITS } from '@/lib/api/rate-limit'

export async function POST(request: Request) {
  const rateLimitResponse = applyRateLimit(request, RATE_LIMITS.auth)
  if (rateLimitResponse) return rateLimitResponse

  try {
    const json = await request.json()
    const { data, error: validationError } = validateJson(json, loginApiSchema)
    if (validationError) return validationError

    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          },
        },
      }
    )

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      return NextResponse.json({ error: { message: error.message } }, { status: 401 })
    }

    return NextResponse.json({ user: authData.user })
  } catch {
    return NextResponse.json({ error: { message: 'Failed to sign in' } }, { status: 500 })
  }
}
