import { NextRequest, NextResponse } from 'next/server'
import { verifyAdmin } from '@/lib/admin/admin-auth'
import { getLiveSessions } from '@/lib/admin/live-events'

export async function GET(request: NextRequest) {
  const admin = await verifyAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const data = getLiveSessions()
  return NextResponse.json(data)
}
