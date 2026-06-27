import { NextResponse } from 'next/server'
import { getUserId, updateProgress, getProgress } from '@/lib/supabase/auth-api'
import { CAREER_PATHS, INTEREST_TO_CATEGORIES, SKILLS_LIST } from '@/lib/constants'

const DEMAND_GROWTH: Record<string, number> = { 'Very High': 90, 'High': 75, 'Medium': 55, 'Low': 35, 'Declining': 15 }
const DIFFICULTY_RISK: Record<string, number> = { 'Beginner': 10, 'Intermediate': 25, 'Advanced': 40, 'Expert': 55 }

export async function POST(request: Request) {
  const userId = await getUserId(request)
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const p = getProgress(userId)
  updateProgress(userId, { simulator_explorations: (p.simulator_explorations || 0) + 1 })

  const userSkills: string[] = body.skills || []
  const userInterests: string[] = body.interests || []

  const scored = CAREER_PATHS.map((path) => {
    let skillScore = 0
    let interestScore = 0

    if (userSkills.length > 0) {
      const matches = path.skills_required.filter(s =>
        userSkills.some((us: string) => us.toLowerCase() === s.toLowerCase())
      ).length
      skillScore = Math.round((matches / Math.max(path.skills_required.length, 1)) * 60)
    }

    if (userInterests.length > 0) {
      const interestTags: string[] = (path as any).interest_tags || []
      const matchedCategories = new Set<string>()
      for (const interest of userInterests) {
        const cats = INTEREST_TO_CATEGORIES[interest] || []
        cats.forEach((c: string) => matchedCategories.add(c))
      }
      const categoryMatch = matchedCategories.has(path.category) ? 1 : 0
      const tagMatches = interestTags.filter((t: string) =>
        userInterests.some((ui: string) => ui.toLowerCase() === t.toLowerCase())
      ).length
      interestScore = categoryMatch * 15 + Math.min(tagMatches * 10, 25)
    }

    const totalScore = Math.min(skillScore + interestScore, 100)

    const matchedSkills = userSkills.filter((us: string) =>
      path.skills_required.some(ps => ps.toLowerCase() === us.toLowerCase())
    )
    const missingSkills = path.skills_required.filter(ps =>
      !userSkills.some((us: string) => us.toLowerCase() === ps.toLowerCase())
    )

    return {
      id: path.title.toLowerCase().replace(/\s+/g, '-'),
      title: path.title,
      description: path.description,
      category: path.category,
      difficulty: path.difficulty,
      estimated_months: path.estimated_months,
      salary_min: path.salary_min,
      salary_max: path.salary_max,
      demand_level: path.demand_level,
      skills_needed: path.skills_required,
      matched_skills: matchedSkills,
      missing_skills: missingSkills,
      fit_score: totalScore,
      growth_potential: DEMAND_GROWTH[path.demand_level] || 60,
      risk_score: DIFFICULTY_RISK[path.difficulty] || 20,
    }
  })

  const sorted = scored.sort((a, b) => b.fit_score - a.fit_score)
  const topResults = sorted.slice(0, 5)

  return NextResponse.json({ paths: topResults, total: sorted.length })
}
