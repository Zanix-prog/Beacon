import { NextResponse } from 'next/server'
import { getUserId, getProgress, updateProgress } from '@/lib/supabase/auth-api'

export async function GET(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  return NextResponse.json(getProgress(userId))
}

export async function PATCH(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const updated = updateProgress(userId, body)
  return NextResponse.json(updated)
}
