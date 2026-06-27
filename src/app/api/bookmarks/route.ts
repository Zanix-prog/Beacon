import { NextResponse } from 'next/server'
import { getUserId, getBookmarks, toggleBookmark } from '@/lib/supabase/auth-api'

export async function GET(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json([])
  return NextResponse.json(getBookmarks(userId))
}

export async function POST(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  toggleBookmark(userId, body.opportunityId)

  return NextResponse.json({
    success: true,
    bookmarked: body.opportunityId,
    bookmarks: getBookmarks(userId),
  })
}
