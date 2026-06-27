import { NextResponse } from 'next/server'
import { getUserId, getProgress, getRoadmaps, saveRoadmap } from '@/lib/supabase/auth-api'

export async function GET(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json([])

  const roadmaps = getRoadmaps(userId)
  const p = getProgress(userId)

  return NextResponse.json(roadmaps.map(r => {
    const stages = r.stages || []
    const total = stages.length
    const completed = stages.filter((s: any) => s.is_completed).length
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0
    let status = 'not_started'
    if (completed === total && total > 0) status = 'completed'
    else if (completed > 0) status = 'active'
    return { ...r, progress, status }
  }))
}

export async function POST(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const roadmap = {
    id: 'rm-' + Date.now(),
    title: body.title || 'Untitled Roadmap',
    career_path: { title: body.career_path || 'Custom' },
    stages: (body.stages || []).map((s: any, i: number) => ({
      id: 's' + (i + 1),
      title: s.title || 'Stage ' + (i + 1),
      description: s.description || '',
      is_completed: false,
      estimated_hours: s.estimated_hours || 10,
    })),
    progress: 0,
    status: 'active',
    estimated_months: body.estimated_months || 6,
    created_at: new Date().toISOString(),
  }
  saveRoadmap(userId, roadmap)
  return NextResponse.json(roadmap)
}
