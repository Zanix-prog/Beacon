import type { UserInput, EducationState, RecommendationResult, CareerClusterWithConfidence, ScoredCareer } from './types'
import { CAREER_ENTRIES } from './career-data'
import { CLUSTER_LIST, CAREER_CLUSTERS } from './clusters'
import { getStreamRelevance } from './stream-mapping'
import { getClusterScoresFromInterests, inferSkillsFromInterests, getAllInferredSkills } from './interest-graph'
import { rankCareers, getBestCluster } from './scoring'
import { getDiscoveryQuestions, generateDiscoveryResult } from './confused-mode'
import { generateRoadmap } from './roadmap-generator'
import { getStageRelevance } from './skill-graph'

// ===================================================================
// Main recommendation orchestrator
// Now accepts EducationState for year/stage-aware filtering
// ===================================================================

export interface EngineOptions {
  topCareers?: number
  includeRoadmap?: boolean
  discoveryQuestionsCount?: number
}

const DEFAULT_OPTIONS: EngineOptions = {
  topCareers: 5,
  includeRoadmap: true,
  discoveryQuestionsCount: 3,
}

/**
 * Main entry point: generate recommendations from user input.
 *
 * Now supports EducationState for year/stage-aware filtering:
 * - School (Class 9-12)
 * - Diploma (Year 1-3)
 * - Undergraduate (Year 1-4)
 * - Postgraduate (Year 1-2)
 * - PhD (Year 1-5)
 */
export function generateRecommendations(
  input: UserInput,
  options: EngineOptions = {}
): RecommendationResult {
  const opts = { ...DEFAULT_OPTIONS, ...options }
  const hasInterests = input.interests.length > 0
  const hasSkills = (input.skills?.length ?? 0) > 0
  const hasStream = !!input.stream && input.stream !== 'not_decided'
  const isConfused = input.confused || (!hasInterests && !hasSkills && !hasStream)

  if (isConfused) {
    return handleConfusedMode(opts)
  }

  if (hasInterests || hasSkills || hasStream) {
    return handleFullRecommendation(input, opts)
  }

  return handlePartialInput(input, opts)
}

function handleConfusedMode(opts: EngineOptions): RecommendationResult {
  const questions = getDiscoveryQuestions(opts.discoveryQuestionsCount || 3)

  return {
    input: { interests: [], confused: true },
    mode: 'confused',
    clusters: CLUSTER_LIST.map(c => ({ cluster: c, confidence: 20 })),
    careers: [],
    message: "It looks like you're not sure where to start. Answer a few quick questions to find the right direction.",
  } as RecommendationResult
}

function handleFullRecommendation(
  input: UserInput,
  opts: EngineOptions
): RecommendationResult {
  const education = input.education

  // Filter careers by education stage if education state is provided
  let eligibleCareers = CAREER_ENTRIES
  if (education) {
    eligibleCareers = CAREER_ENTRIES.map(career => {
      const stageScore = getStageRelevance(career.difficulty, education.stage)
      // Only filter out if stage relevance is very low
      return { career, stageScore }
    })
      .filter(({ stageScore }) => stageScore >= 3)
      .map(({ career }) => career)
  }

  // Get cluster confidence from interests + stream
  const interestClusterScores = getClusterScoresFromInterests(input.interests)
  const streamScores = getStreamRelevance(input.stream)

  const clusterConfidence: CareerClusterWithConfidence[] = CLUSTER_LIST.map(cluster => {
    const interestScore = interestClusterScores[cluster.id] || 0
    const streamScore = streamScores[cluster.id] || 0
    const hasInterestWeight = input.interests.length > 0 ? 0.6 : 0
    const hasStreamWeight = input.stream ? 0.4 : 0
    const totalWeight = hasInterestWeight + hasStreamWeight || 1

    const weightedScore = ((interestScore * hasInterestWeight) + (streamScore * hasStreamWeight)) / totalWeight
    const confidence = Math.round((weightedScore / 10) * 100)

    return { cluster, confidence }
  }).sort((a, b) => b.confidence - a.confidence)

  // Get top career matches with scores
  const ranked = rankCareers(eligibleCareers, input, opts.topCareers || 5)
  const bestCluster = getBestCluster(input)

  // Generate roadmap with education state awareness
  let roadmap = undefined
  if (opts.includeRoadmap && ranked.length > 0) {
    roadmap = generateRoadmap(ranked[0].career.id, education)
  }

  const topCluster = clusterConfidence[0]
  const inferredSkills = getAllInferredSkills(input.interests)
  const skillNote = inferredSkills.length > 0
    ? ` You may develop skills in ${inferredSkills.slice(0, 3).join(', ')}.`
    : ''

  const stageContext = education
    ? ` for ${education.stage === 'school' ? 'Class ' + education.year : education.stage.toUpperCase() + ' Year ' + education.year}`
    : ''

  const message =
    `Based on your ${input.interests.length > 0 ? 'interests' : 'profile'}${input.stream ? ' and academic background' : ''}, you show strongest alignment with the ${topCluster.cluster.name} cluster.${skillNote} Here are your top career matches ranked by fit${stageContext}:`

  return {
    input,
    mode: 'full',
    clusters: clusterConfidence,
    careers: ranked,
    roadmap,
    message,
  }
}

function handlePartialInput(
  input: UserInput,
  opts: EngineOptions
): RecommendationResult {
  const ranked = rankCareers(CAREER_ENTRIES, input, opts.topCareers || 5)
  const clusterConfidence: CareerClusterWithConfidence[] = CLUSTER_LIST.map(cluster => {
    const interestScore = getClusterScoresFromInterests(input.interests)[cluster.id] || 0
    const streamScore = getStreamRelevance(input.stream)[cluster.id] || 0
    const confidence = Math.round(((interestScore + streamScore) / 20) * 100)
    return { cluster, confidence }
  }).sort((a, b) => b.confidence - a.confidence)

  return {
    input,
    mode: 'discovery',
    clusters: clusterConfidence,
    careers: ranked.slice(0, 3),
    message: 'Provide more information about your interests for more accurate recommendations. Here are some suggestions based on what we know so far.',
  }
}

/**
 * Process discovery answers into full recommendations
 */
export function processDiscoveryAnswers(
  answers: Record<string, string>,
  opts: EngineOptions = {}
): RecommendationResult {
  const result = generateDiscoveryResult(answers)
  const topCareer = result.recommendedCareers[0]

  let roadmap = undefined
  if (opts.includeRoadmap && topCareer) {
    roadmap = generateRoadmap(topCareer.career.id)
  }

  return {
    input: { interests: [], confused: true },
    mode: 'discovery',
    clusters: result.clusters,
    careers: result.recommendedCareers,
    roadmap,
    message: result.message,
  }
}

/**
 * Score an existing skill set against careers (for upskilling)
 */
export function findUpskillPath(
  currentSkills: string[],
  targetCluster?: string
): ScoredCareer[] {
  const input: UserInput = {
    skills: currentSkills,
    interests: [],
    stream: null,
  }

  const careers = targetCluster
    ? CAREER_ENTRIES.filter(c => c.cluster === targetCluster || c.category === targetCluster)
    : CAREER_ENTRIES

  const ranked = rankCareers(careers, input, 5)

  return ranked.map(scored => {
    const overlap = scored.career.skillsRequired.filter(s =>
      currentSkills.some(cs => cs.toLowerCase() === s.toLowerCase())
    ).length
    return {
      ...scored,
      scores: {
        ...scored.scores,
        overall: Math.min(100, scored.scores.overall + (overlap * 5)),
      },
    }
  }).sort((a, b) => b.scores.overall - a.scores.overall)
}

export { getDiscoveryQuestions }
