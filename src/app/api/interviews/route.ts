import { NextResponse } from 'next/server'
import { getUserId, updateProgress, getProgress } from '@/lib/supabase/auth-api'

export async function GET(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ interviews_completed: 0, total_score: 0, readiness: 0 })

  const p = getProgress(userId)
  return NextResponse.json({
    interviews_completed: p.interviews_completed || 0,
    total_score: p.total_interview_score || 0,
    readiness: p.interview_readiness || 0,
  })
}

export async function POST(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const score = Math.floor(Math.random() * 30 + 65)
  const p = getProgress(userId)

  updateProgress(userId, {
    interviews_completed: (p.interviews_completed || 0) + 1,
    total_interview_score: (p.total_interview_score || 0) + score,
    interview_readiness: Math.min(100, (p.interview_readiness || 0) + 15),
  })

  return NextResponse.json({
    success: true,
    score,
    type: body.type || 'general',
    question_count: body.answers?.length || 0,
  })
}
