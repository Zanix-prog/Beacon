import { NextResponse } from 'next/server'
import { getUserId, updateProgress } from '@/lib/supabase/auth-api'

export async function POST(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const score = Math.floor(Math.random() * 30) + 55

  updateProgress(userId, {
    resume_uploaded: true,
    resume_score: score,
  })

  return NextResponse.json({
    success: true,
    score,
    filename: body.filename || 'resume.pdf',
    suggestions: [
      { priority: 'high', text: 'Add a professional summary highlighting your key achievements', category: 'Content' },
      { priority: 'high', text: 'Include more industry-specific keywords from job descriptions', category: 'Keywords' },
      { priority: 'medium', text: 'Add links to your portfolio or GitHub profile', category: 'Links' },
      { priority: 'medium', text: 'Quantify achievements with numbers and metrics', category: 'Content' },
      { priority: 'low', text: 'Use a cleaner, ATS-friendly format', category: 'Formatting' },
    ],
  })
}
