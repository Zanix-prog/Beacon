import type { CareerEntry, CareerScores, UserInput, CareerClusterId } from './types'
import { getStreamRelevance } from './stream-mapping'
import { getClusterScoresFromInterests, getAllInferredSkills } from './interest-graph'
import { getClusterByCareerCategory } from './clusters'

// ===================================================================
// Weighted scoring engine
// ===================================================================

const WEIGHTS = {
  interestMatch: 0.35,
  subjectMatch: 0.25,
  difficultyMatch: 0.15,
  salaryFit: 0.10,
  effortRequired: 0.15,
}

/**
 * Score a single career against a user's input
 */
export function scoreCareer(career: CareerEntry, input: UserInput): CareerScores {
  const interestMatch = computeInterestMatch(career, input.interests)
  const subjectMatch = computeSubjectMatch(career, input.stream)
  const difficultyMatch = computeDifficultyMatch(career, input)
  const salaryFit = computeSalaryFit(career, input.goal)
  const effortRequired = computeEffortScore(career, input)

  const overall = Math.round(
    (interestMatch * WEIGHTS.interestMatch) +
    (subjectMatch * WEIGHTS.subjectMatch) +
    (difficultyMatch * WEIGHTS.difficultyMatch) +
    (salaryFit * WEIGHTS.salaryFit) +
    (effortRequired * WEIGHTS.effortRequired)
  )

  return {
    interestMatch: Math.round(interestMatch),
    subjectMatch: Math.round(subjectMatch),
    difficultyMatch: Math.round(difficultyMatch),
    salaryFit: Math.round(salaryFit),
    effortRequired: Math.round(effortRequired),
    overall: Math.min(100, Math.max(0, overall)),
  }
}

/**
 * Interest match: how well the career's interest tags
 * overlap with the user's stated interests + inferred skills
 */
function computeInterestMatch(career: CareerEntry, interests: string[]): number {
  if (interests.length === 0) return 50 // neutral score for no interests

  const careerInterestTags = (career.interestsServed || []).map(i => i.toLowerCase().trim())
  const userInterests = interests.map(i => i.toLowerCase().trim())

  // --- Direct interest overlap (best signal) ---
  let directMatches = 0
  for (const ui of userInterests) {
    if (careerInterestTags.some(ct => ct.includes(ui) || ui.includes(ct))) {
      directMatches += 1
    }
  }
  const directRatio = interests.length > 0 ? directMatches / interests.length : 0

  // --- Inferred skill overlap against BOTH career skills AND interest tags ---
  // Inferred skills are abstract (e.g. "Problem Solving") which often match
  // a career's interest tags (e.g. "Problem Solving") rather than tool names.
  const inferredSkills = getAllInferredSkills(interests).map(s => s.toLowerCase().trim())
  const careerAllTags = [...new Set([
    ...(career.skillsRequired || []).map(s => s.toLowerCase().trim()),
    ...careerInterestTags,
  ])]

  let inferredMatches = 0
  for (const is of inferredSkills) {
    if (careerAllTags.some(ct => ct.includes(is) || is.includes(ct))) {
      inferredMatches += 1
    }
  }
  const inferredRatio = careerAllTags.length > 0
    ? Math.min(inferredMatches / Math.min(inferredSkills.length, careerAllTags.length), 1)
    : 0

  // --- Cluster affinity bonus ---
  // Adds a gentle lift for careers in clusters the user's interests align with.
  const userClusterScores = getClusterScoresFromInterests(interests)
  const careerCluster = getClusterByCareerCategory(career.category)
  const clusterBonus = (userClusterScores[careerCluster] || 0) * 2

  // Weighted blend: 50% direct interest, 30% inferred overlap, 20% cluster
  const score = (directRatio * 50) + (inferredRatio * 30) + (clusterBonus * 1.0)

  return Math.min(100, Math.max(0, Math.round(score * 10) / 10))
}

/**
 * Subject/stream match: relevance of the user's academic stream
 */
function computeSubjectMatch(career: CareerEntry, stream: UserInput['stream']): number {
  if (!stream || stream === 'not_decided') return 50

  const relevance = career.streamRelevance[stream]
  if (relevance === undefined) return 30

  return (relevance / 10) * 100
}

/**
 * Difficulty match: beginners get higher scores for easier careers,
 * advanced users get higher scores for harder careers
 */
function computeDifficultyMatch(career: CareerEntry, input: UserInput): number {
  const hasExplicitSkills = (input.skills?.length ?? 0) > 0

  // Estimate skill level from explicit skills OR inferred from interests
  let skillLevel = 0
  if (hasExplicitSkills) {
    skillLevel = Math.min(input.skills!.length * 2, 10)
  } else if (input.interests.length > 0) {
    // Having interests implies some affinity — bump level slightly
    const inferredCount = getAllInferredSkills(input.interests).length
    skillLevel = Math.min(1 + Math.floor(inferredCount / 3), 5)
  } else if (input.confused) {
    skillLevel = 0 // true newcomer
  } else {
    skillLevel = 2 // mild default for partial input
  }

  const difficultyMap = { 'beginner': 3, 'intermediate': 6, 'advanced': 9 }
  const careerDifficulty = difficultyMap[career.difficulty]

  // Closer skill-to-difficulty match = higher score
  const diff = Math.abs(skillLevel - careerDifficulty)
  const score = Math.max(0, 100 - (diff * 12))

  // Confused users get easier careers pushed higher
  if (input.confused && career.difficulty !== 'beginner') {
    return score * 0.5
  }

  return score
}

/**
 * Salary fit: how well the career aligns with the user's goal intent
 */
function computeSalaryFit(career: CareerEntry, goal: UserInput['goal']): number {
  const avgSalary = (career.salaryMin + career.salaryMax) / 2

  if (!goal || goal === 'not_sure') {
    // Differentiate by actual salary even without a stated goal
    return Math.min(100, 35 + (avgSalary / 200000) * 65)
  }

  switch (goal) {
    case 'high_salary':
      return Math.min(100, (avgSalary / 200000) * 100)
    case 'government_job':
      return career.category === 'Government' || career.goalRelevance?.government_job ? 90 : 30
    case 'coding_career':
      return career.category === 'Engineering' || career.goalRelevance?.coding_career ? 95 : 20
    case 'creative_career':
      return career.category === 'Design' || career.category === 'Media' || career.goalRelevance?.creative_career ? 95 : 20
    case 'help_people':
      return ['Healthcare', 'Education', 'Social Work'].includes(career.category) || career.goalRelevance?.help_people ? 90 : 30
    case 'job_security': {
      const demandScore: Record<string, number> = { very_high: 95, high: 80, medium: 50, low: 20 }
      return demandScore[career.demandLevel] || 50
    }
    case 'start_business':
      return career.title === 'Entrepreneur' || career.goalRelevance?.start_business ? 95 : 40
    default:
      return 60
  }
}

/**
 * Effort required score: lower for beginners who need less time,
 * adjusted for confused users
 */
function computeEffortScore(career: CareerEntry, input: UserInput): number {
  const months = career.estimatedMonths
  const hasSkills = (input.skills?.length ?? 0) > 0

  // Base effort inversely proportional to time (shorter = less effort)
  let baseScore = Math.max(20, 100 - (months * 2.5))

  // Confused users get effort penalty removed
  if (input.confused) {
    baseScore = Math.min(baseScore, 60) // cap effort score so easier paths float up
  }

  // People with skills get a boost for harder careers
  if (hasSkills && months > 12) {
    baseScore += 15
  }

  return Math.min(100, Math.max(0, baseScore))
}

/**
 * Rank careers by overall score, return top N
 */
export function rankCareers(
  careers: CareerEntry[],
  input: UserInput,
  topN: number = 10
): { career: CareerEntry; scores: CareerScores; cluster: CareerClusterId }[] {
  const scored = careers.map(career => {
    const scores = scoreCareer(career, input)
    const cluster = getClusterByCareerCategory(career.category)
    return { career, scores, cluster }
  })

  // Sort by overall score descending
  scored.sort((a, b) => b.scores.overall - a.scores.overall)

  return scored.slice(0, topN)
}

/**
 * Get the best cluster for a user based on all inputs
 */
export function getBestCluster(input: UserInput): { cluster: CareerClusterId; score: number } {
  const interestClusterScores = getClusterScoresFromInterests(input.interests)
  const streamScores = getStreamRelevance(input.stream)

  const combined: Record<CareerClusterId, number> = {
    tech_builder: 0,
    health_science: 0,
    business_money: 0,
    creative_media: 0,
    people_society: 0,
  }

  for (const key of Object.keys(combined) as CareerClusterId[]) {
    combined[key] = (interestClusterScores[key] * 0.6) + (streamScores[key] * 0.4)
  }

  const entries = Object.entries(combined) as [CareerClusterId, number][]
  entries.sort((a, b) => b[1] - a[1])

  return { cluster: entries[0][0], score: entries[0][1] }
}
