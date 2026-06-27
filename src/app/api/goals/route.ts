import { NextResponse } from 'next/server'
import { getUserId, updateProgress, getProgress, getGoals, saveGoal } from '@/lib/supabase/auth-api'

export async function GET(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json([])
  return NextResponse.json(getGoals(userId))
}

export async function POST(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const goal = {
    id: Date.now().toString(),
    title: body.title || 'Untitled Goal',
    description: body.description || '',
    category: body.category || 'Skills',
    deadline: body.deadline || '',
    priority: body.priority || 'medium',
    progress: 0,
    status: 'active',
    created_at: new Date().toISOString(),
  }
  saveGoal(userId, goal)
  const p = getProgress(userId)
  updateProgress(userId, { goals_created: (p.goals_created || 0) + 1 })
  return NextResponse.json({ success: true, goal })
}
