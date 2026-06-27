import { NextResponse } from 'next/server'
import { getUserId } from '@/lib/supabase/auth-api'
import { getProfile } from '@/lib/supabase/auth-api'

export async function GET() {
  const userId = await getUserId()
  if (!userId) {
    const res = NextResponse.json({ user: null }, { status: 401 })
    res.cookies.set('beacon_token', '', { maxAge: 0, path: '/' })
    return res
  }

  const profile = getProfile(userId)
  return NextResponse.json({
    user: { id: userId, ...profile },
    profile,
  })
}
