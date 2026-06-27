import { NextResponse } from 'next/server'
import { getUserId } from '@/lib/supabase/auth-api'
import { getResumeAnalyses, clearResumeAnalyses } from '@/lib/resume-storage'

// GET /api/resume/history — get analysis history
export async function GET() {
  const userId = await getUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const analyses = getResumeAnalyses(userId)
  return NextResponse.json({ analyses })
}

// DELETE /api/resume/history — clear all analysis history
export async function DELETE() {
  const userId = await getUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  clearResumeAnalyses(userId)
  return NextResponse.json({ success: true, message: 'Analysis history cleared' })
}
