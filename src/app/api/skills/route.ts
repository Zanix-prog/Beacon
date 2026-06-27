import { NextResponse } from 'next/server'
import { getUserId, updateProgress, getProgress } from '@/lib/supabase/auth-api'

export async function POST(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const p = getProgress(userId)
  const identified = (p.skills_identified || 0) + 3

  updateProgress(userId, { skills_identified: identified })

  return NextResponse.json({
    score: 62,
    strengths: ['Communication', 'Excel', 'Problem Solving'],
    weaknesses: ['SQL', 'Data Visualization'],
    missing: [
      { skill: 'SQL', currentLevel: 2, requiredLevel: 8, category: 'Technical' },
      { skill: 'Python', currentLevel: 3, requiredLevel: 7, category: 'Technical' },
      { skill: 'Statistics', currentLevel: 4, requiredLevel: 6, category: 'Technical' },
    ],
    actionPlan: [
      'Complete SQL fundamentals course (2 weeks)',
      'Build 3 portfolio projects with real datasets',
      'Practice data visualization with Power BI',
      'Learn Python for data analysis',
    ],
  })
}
