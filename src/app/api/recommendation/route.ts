import { NextRequest, NextResponse } from 'next/server'
import { generateRecommendations, processDiscoveryAnswers, getDiscoveryQuestions } from '@/lib/recommendation'
import type { UserInput } from '@/lib/recommendation'
import { applyRateLimit, RATE_LIMITS } from '@/lib/api/rate-limit'
import { recommendRequestSchema, validateJson } from '@/lib/api/validation'

// ===================================================================
// POST /api/recommendation
// Main recommendation endpoint
//
// Body:
//   { mode: 'recommend', input: UserInput }
//   { mode: 'discovery', answers: Record<string, string> }
//   { mode: 'questions' }
// ===================================================================

export async function POST(request: NextRequest) {
  const rateLimitResponse = applyRateLimit(request, RATE_LIMITS.recommendation)
  if (rateLimitResponse) return rateLimitResponse

  try {
    const json = await request.json()
    const { data, error: validationError } = validateJson(json, recommendRequestSchema)
    if (validationError) return validationError
    const { mode } = data

    switch (mode) {
      case 'recommend': {
        if (!data.input) {
          return NextResponse.json({ error: 'Missing input' }, { status: 400 })
        }

        const result = generateRecommendations(data.input as UserInput, data.options)
        return NextResponse.json(result)
      }

      case 'discovery': {
        if (!data.answers || typeof data.answers !== 'object') {
          return NextResponse.json({ error: 'Missing answers' }, { status: 400 })
        }

        const result = processDiscoveryAnswers(data.answers!)
        return NextResponse.json(result)
      }

      case 'questions': {
        const count = data.count || 3
        const questions = getDiscoveryQuestions(count)
        return NextResponse.json({ questions })
      }

      case 'roadmap': {
        if (!data.careerId) {
          return NextResponse.json({ error: 'Missing careerId' }, { status: 400 })
        }
        const { generateRoadmap } = await import('@/lib/recommendation/roadmap-generator')
        const roadmap = generateRoadmap(data.careerId)
        return NextResponse.json(roadmap)
      }

      default:
        return NextResponse.json({ error: `Unknown mode: ${mode}` }, { status: 400 })
    }
  } catch (error) {
    console.error('Recommendation API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ===================================================================
// GET /api/recommendation?mode=careers&cluster=tech_builder
//                             &skill=Python
//                             &stream=science_pcm
// ===================================================================

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const mode = searchParams.get('mode')

  switch (mode) {
    case 'careers': {
      const cluster = searchParams.get('cluster')
      const { getCareersByCluster } = await import('@/lib/recommendation')
      const { CAREER_ENTRIES } = await import('@/lib/recommendation/career-data')

      if (cluster) {
        return NextResponse.json({
          careers: getCareersByCluster(cluster as any),
        })
      }

      return NextResponse.json({
        careers: CAREER_ENTRIES,
        total: CAREER_ENTRIES.length,
      })
    }

    case 'clusters': {
      const { CLUSTER_LIST } = await import('@/lib/recommendation')
      return NextResponse.json({ clusters: CLUSTER_LIST })
    }

    case 'interests': {
      const { ALL_INTEREST_LABELS, INTEREST_CATEGORIES } = await import('@/lib/recommendation')
      return NextResponse.json({
        interests: ALL_INTEREST_LABELS,
        categories: INTEREST_CATEGORIES,
      })
    }

    default:
      return NextResponse.json({ error: `Unknown mode: ${mode}` }, { status: 400 })
  }
}
