import { NextResponse } from 'next/server'
import { getUserId } from '@/lib/supabase/auth-api'
import { clearResumeAnalyses, cleanupUserTempFiles, clearResumeSettings } from '@/lib/resume-storage'

// POST /api/resume/delete — delete all user resume data (analyses, temp files, AND API key)
export async function POST() {
  const userId = await getUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    clearResumeAnalyses(userId)
    cleanupUserTempFiles(userId)
    clearResumeSettings(userId)

    return NextResponse.json({
      success: true,
      message: 'All resume data has been deleted permanently.',
    })
  } catch (error) {
    console.error('[Resume Delete] Error:', error)
    return NextResponse.json({ error: 'Failed to delete resume data' }, { status: 500 })
  }
}
