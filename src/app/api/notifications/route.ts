import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json([
    { id: '1', title: 'Roadmap Progress', message: 'You completed SQL Basics!', type: 'milestone', is_read: false, created_at: '2026-06-17T10:00:00Z' },
    { id: '2', title: 'Goal Achieved', message: 'Congratulations! You completed "Learn Python"', type: 'achievement', is_read: false, created_at: '2026-06-16T15:30:00Z' },
    { id: '3', title: 'Resume Score Updated', message: 'Your resume score improved to 72', type: 'system', is_read: true, created_at: '2026-06-15T09:00:00Z' },
  ])
}

export async function PATCH(request: Request) {
  const body = await request.json()
  return NextResponse.json({ success: true, ...body })
}
