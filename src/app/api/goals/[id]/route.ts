import { NextResponse } from 'next/server'
import { getUserId, updateProgress, getProgress, getGoals, saveGoal, deleteGoal } from '@/lib/supabase/auth-api'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await request.json()
  const goals = getGoals(userId)
  const goal = goals.find(g => g.id === id)
  if (!goal) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  Object.assign(goal, body)

  const p = getProgress(userId)
  if (body.status === 'completed') {
    goal.progress = 100
    updateProgress(userId, { goals_completed: (p.goals_completed || 0) + 1 })
  }
  if (body.status === 'active' && goal.status === 'completed') {
    goal.progress = 0
    updateProgress(userId, { goals_completed: Math.max(0, (p.goals_completed || 0) - 1) })
  }
  if (body.status === 'active' && goal.status !== 'completed') {
    goal.progress = body.progress ?? goal.progress
  }

  saveGoal(userId, goal)
  return NextResponse.json({ success: true, goal })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  deleteGoal(userId, id)
  return NextResponse.json({ success: true })
}
