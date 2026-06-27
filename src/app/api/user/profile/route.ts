import { NextResponse } from 'next/server'
import { getUserId, saveProfile, getProfile } from '@/lib/supabase/auth-api'

export async function GET(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const profile = getProfile(userId)
  return NextResponse.json(profile || { user_id: userId, onboarding_completed: false })
}

export async function PUT(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  saveProfile(userId, body)
  return NextResponse.json({ success: true, profile: getProfile(userId) })
}
