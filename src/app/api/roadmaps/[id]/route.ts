import { NextResponse } from 'next/server'
import { getUserId, getProgress, updateProgress, getRoadmaps, saveRoadmap } from '@/lib/supabase/auth-api'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json(null, { status: 401 })

  const { id } = await params
  const roadmaps = getRoadmaps(userId)
  const roadmap = roadmaps.find(r => r.id === id)
  if (!roadmap) return NextResponse.json(null, { status: 404 })

  const p = getProgress(userId)
  return NextResponse.json({
    ...roadmap,
    progress: p?.roadmap_progress || 0,
  })
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await request.json()
  const roadmaps = getRoadmaps(userId)
  const roadmap = roadmaps.find(r => r.id === id)
  if (!roadmap) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (body.stages) {
    roadmap.stages = body.stages
  }
  if (typeof body.is_completed !== 'undefined' && body.stage_id) {
    const stage = roadmap.stages.find((s: any) => s.id === body.stage_id)
    if (stage) {
      stage.is_completed = body.is_completed
      const total = roadmap.stages.length
      const completed = roadmap.stages.filter((s: any) => s.is_completed).length
      const progress = Math.round((completed / total) * 100)
      roadmap.progress = progress
      if (completed === total && total > 0) {
        roadmap.status = 'completed'
      } else if (completed > 0) {
        roadmap.status = 'active'
      } else {
        roadmap.status = 'not_started'
      }
      updateProgress(userId, {
        roadmap_stages_completed: completed,
        roadmap_progress: progress,
      })
    }
  }

  saveRoadmap(userId, roadmap)
  return NextResponse.json(roadmap)
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { deleteRoadmap } = await import('@/lib/supabase/auth-api')
  deleteRoadmap(userId, id)
  return NextResponse.json({ success: true })
}
