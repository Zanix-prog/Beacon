import { NextResponse } from 'next/server'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return NextResponse.json({
    id,
    type: 'technical',
    role: 'Software Engineer',
    questions: [
      { question: 'Explain the difference between var, let, and const', answer: '', feedback: '', score: 0, type: 'technical' },
      { question: 'What is the time complexity of binary search?', answer: '', feedback: '', score: 0, type: 'technical' },
    ],
    score: 0,
  })
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const body = await request.json()
  return NextResponse.json({ success: true, ...body })
}
