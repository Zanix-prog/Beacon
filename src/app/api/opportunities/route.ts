import { NextResponse } from 'next/server'
import { getUserId, updateProgress, getProgress } from '@/lib/supabase/auth-api'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')

  const opportunities = [
    { id: 1, title: 'Software Engineer Intern', company: 'Google', location: 'Mountain View, CA', type: 'internship', salary: '$8,000/mo', deadline: 'Jul 15', remote: false, industry: 'Technology' },
    { id: 2, title: 'Data Analyst', company: 'Stripe', location: 'San Francisco, CA', type: 'job', salary: '$85K - $120K', deadline: 'Aug 1', remote: true, industry: 'Technology' },
    { id: 3, title: 'Fullbright Scholarship', company: 'US Department of State', location: 'Various', type: 'scholarship', salary: '$40,000', deadline: 'Oct 1', remote: false, industry: 'Education' },
  ]

  const filtered = type ? opportunities.filter((o) => o.type === type) : opportunities
  return NextResponse.json(filtered)
}

export async function POST(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const p = getProgress(userId)
  updateProgress(userId, { opportunities_saved: (p.opportunities_saved || 0) + 1 })

  return NextResponse.json({ success: true, bookmarked: body.opportunityId })
}
