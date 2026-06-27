import type { DiscoveryQuestion, DiscoveryResult, CareerClusterWithConfidence, UserInput, CareerClusterId } from './types'
import { CAREER_CLUSTERS, CLUSTER_LIST } from './clusters'
import { rankCareers } from './scoring'
import { CAREER_ENTRIES } from './career-data'

// ===================================================================
// Discovery mode — for users who have no idea what they want
// 3-5 simple questions → 2-3 career paths max
// ===================================================================

const DISCOVERY_QUESTIONS: DiscoveryQuestion[] = [
  {
    id: 'build_analyze_create',
    question: 'Do you prefer building things, analyzing data, or creating content?',
    options: [
      { label: 'Building things', value: 'build', clusters: ['tech_builder'], weight: 8 },
      { label: 'Analyzing data', value: 'analyze', clusters: ['tech_builder', 'business_money'], weight: 7 },
      { label: 'Creating content', value: 'create', clusters: ['creative_media'], weight: 8 },
      { label: 'Helping people', value: 'help', clusters: ['people_society', 'health_science'], weight: 7 },
    ],
  },
  {
    id: 'work_style',
    question: 'Do you prefer working alone, with people, or leading a team?',
    options: [
      { label: 'Working alone', value: 'solo', clusters: ['tech_builder', 'creative_media'], weight: 6 },
      { label: 'Working with people', value: 'team', clusters: ['people_society', 'health_science', 'business_money'], weight: 7 },
      { label: 'Leading a team', value: 'lead', clusters: ['business_money', 'people_society'], weight: 8 },
    ],
  },
  {
    id: 'subject_preference',
    question: 'Which sounds more interesting: science/business/creative work?',
    options: [
      { label: 'Science & Tech', value: 'science', clusters: ['tech_builder', 'health_science'], weight: 8 },
      { label: 'Business & Money', value: 'business', clusters: ['business_money'], weight: 8 },
      { label: 'Creative & Arts', value: 'creative', clusters: ['creative_media', 'people_society'], weight: 7 },
      { label: 'Not sure yet', value: 'unsure', clusters: ['tech_builder', 'business_money', 'creative_media', 'health_science', 'people_society'], weight: 2 },
    ],
  },
  {
    id: 'salary_stability',
    question: 'What matters more to you right now: high salary or job stability?',
    options: [
      { label: 'High salary potential', value: 'salary', clusters: ['tech_builder', 'business_money'], weight: 7 },
      { label: 'Job stability', value: 'stability', clusters: ['people_society', 'health_science'], weight: 7 },
      { label: 'Creative freedom', value: 'freedom', clusters: ['creative_media', 'tech_builder'], weight: 6 },
      { label: 'Making a difference', value: 'impact', clusters: ['people_society', 'health_science'], weight: 7 },
    ],
  },
  {
    id: 'learning_style',
    question: 'How do you prefer to learn new things?',
    options: [
      { label: 'Hands-on practice', value: 'hands_on', clusters: ['tech_builder', 'creative_media'], weight: 5 },
      { label: 'Studying theory', value: 'theory', clusters: ['health_science', 'people_society'], weight: 5 },
      { label: 'Watching tutorials', value: 'visual', clusters: ['creative_media', 'tech_builder'], weight: 4 },
      { label: 'Learning by teaching', value: 'teach', clusters: ['people_society'], weight: 5 },
    ],
  },
]

export function getDiscoveryQuestions(count: number = 3): DiscoveryQuestion[] {
  // Shuffle and pick first `count` questions for variety
  const shuffled = [...DISCOVERY_QUESTIONS].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

/**
 * Compute cluster confidence from discovery answers
 */
export function computeDiscoveryConfidence(
  answers: Record<string, string>
): CareerClusterWithConfidence[] {
  const clusterScores: Record<CareerClusterId, number> = {
    tech_builder: 0,
    health_science: 0,
    business_money: 0,
    creative_media: 0,
    people_society: 0,
  }

  for (const [questionId, answerValue] of Object.entries(answers)) {
    const question = DISCOVERY_QUESTIONS.find(q => q.id === questionId)
    if (!question) continue

    const option = question.options.find(o => o.value === answerValue)
    if (!option) continue

    for (const cluster of option.clusters) {
      clusterScores[cluster] += option.weight
    }
  }

  // Normalize to 0-100
  const maxScore = Math.max(...Object.values(clusterScores), 1)
  const totalWeight = Object.values(clusterScores).reduce((a, b) => a + b, 0)

  return CLUSTER_LIST.map(cluster => ({
    cluster,
    confidence: Math.round((clusterScores[cluster.id] / maxScore) * 100),
  })).sort((a, b) => b.confidence - a.confidence)
}

/**
 * Generate discovery result from answers
 */
export function generateDiscoveryResult(
  answers: Record<string, string>
): DiscoveryResult {
  const clusterConfidence = computeDiscoveryConfidence(answers)

  // Take top 2 clusters
  const topClusters = clusterConfidence.slice(0, 2)

  // Build a synthetic UserInput from the discovery answers to feed into scoring
  const syntheticInput: UserInput = {
    stream: null,
    interests: [],
    confused: true,
  }

  // Derive interests from top clusters
  const clusterInterestMap: Record<CareerClusterId, string[]> = {
    tech_builder: ['technology', 'building things', 'problem solving'],
    health_science: ['science', 'healthcare', 'biology'],
    business_money: ['business', 'strategy', 'numbers'],
    creative_media: ['creative work', 'designing', 'storytelling'],
    people_society: ['teaching', 'communication', 'psychology'],
  }

  for (const c of topClusters) {
    const interests = clusterInterestMap[c.cluster.id] || []
    syntheticInput.interests.push(...interests)
  }

  // Get top 3 careers for the best cluster
  const allCareers = CAREER_ENTRIES.filter(
    c => topClusters.some(tc => tc.cluster.id === getClusterForCategory(c.category))
  )

  const ranked = rankCareers(allCareers, syntheticInput, 3)

  // Generate helpful message
  const primaryCluster = topClusters[0]
  const secondaryCluster = topClusters.length > 1 ? topClusters[1] : null

  const message =
    `Based on your answers, you seem most suited for the **${primaryCluster.cluster.name}** career cluster.` +
    (secondaryCluster && secondaryCluster.confidence > 30
      ? ` You also show strong alignment with **${secondaryCluster.cluster.name}**.`
      : '') +
    ` Here are some career paths to explore:`

  return {
    clusters: clusterConfidence,
    recommendedCareers: ranked,
    message,
  }
}

/**
 * Get cluster for career category (local helper to avoid circular imports)
 */
function getClusterForCategory(category: string): CareerClusterId {
  const map: Record<string, CareerClusterId> = {
    'Engineering': 'tech_builder',
    'Data & Analytics': 'tech_builder',
    'Security': 'tech_builder',
    'Technology': 'tech_builder',
    'Healthcare': 'health_science',
    'Science': 'health_science',
    'Finance': 'business_money',
    'Business': 'business_money',
    'Marketing': 'business_money',
    'Sales': 'business_money',
    'Consulting': 'business_money',
    'Product': 'business_money',
    'Management': 'business_money',
    'Design': 'creative_media',
    'Media': 'creative_media',
    'Communication': 'creative_media',
    'Education': 'people_society',
    'Legal': 'people_society',
    'Operations': 'people_society',
    'Hospitality': 'people_society',
    'Trades': 'tech_builder',
  }
  return map[category] || 'tech_builder'
}
