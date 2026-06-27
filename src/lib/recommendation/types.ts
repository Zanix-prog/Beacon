// ===================================================================
// Core types for the Beacon graph-based recommendation engine
// ===================================================================

// ---- INPUT LAYER ----

export type AcademicStream = 'science_pcm' | 'science_pcb' | 'science_pcmb' | 'commerce' | 'arts_humanities' | 'not_decided'

export type GoalIntent = 'high_salary' | 'government_job' | 'coding_career' | 'creative_career' | 'help_people' | 'job_security' | 'start_business' | 'not_sure'

/** Education stage: where the user is in their academic journey */
export type EducationStage = 'school' | 'diploma' | 'ug' | 'pg' | 'phd'

/** Experience level independent of formal education */
export type ExperienceLevel = 'none' | 'beginner' | 'intermediate' | 'advanced'

/** Full education state model — replaces flat stream with structured academic position */
export interface EducationState {
  stage: EducationStage
  /** Year within the stage (1-based: 9-12 for school, 1-3 for diploma, 1-4 for ug, 1-2 for pg, 1-5 for phd) */
  year: number
  stream: AcademicStream
  goal: GoalIntent | null
  experienceLevel: ExperienceLevel
}

export interface UserInput {
  stream?: AcademicStream | null
  interests: string[]          // free-text interest signals
  skills?: string[]            // optional
  goal?: GoalIntent | null
  confused?: boolean           // "I don't know anything" mode
  /** Optional education state for year/stage-aware recommendations */
  education?: EducationState | null
}

// ---- CAREER CLUSTERS ----

export type CareerClusterId = 'tech_builder' | 'health_science' | 'business_money' | 'creative_media' | 'people_society'

export interface CareerCluster {
  id: CareerClusterId
  name: string
  description: string
  color: string
  exampleCareers: string[]
}

// ---- CAREER PATH (scored) ----

export interface ScoredCareer {
  career: CareerEntry
  scores: CareerScores
  cluster: CareerClusterId
  suggestedPath?: string       // e.g. "self-taught" | "degree" | "bootcamp"
}

export interface CareerScores {
  interestMatch: number        // 0-100
  subjectMatch: number         // 0-100
  difficultyMatch: number      // 0-100 (lower difficulty = higher score for beginners)
  salaryFit: number            // 0-100 (based on goal intent)
  effortRequired: number       // 0-100 (higher = more effort)
  overall: number              // weighted sum
}

// ---- CAREER ENTRY ----

export interface CareerEntry {
  id: string
  title: string
  description: string
  cluster: CareerClusterId
  category: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimatedMonths: number
  salaryMin: number
  salaryMax: number
  demandLevel: 'low' | 'medium' | 'high' | 'very_high'
  skillsRequired: string[]
  interestsServed: string[]
  streamRelevance: Partial<Record<AcademicStream, number>> // 0-10 relevance per stream
  goalRelevance: Partial<Record<GoalIntent, number>>       // 0-10 relevance per goal
  /** Stage/year relevance: which education stages this career is realistic for (0-10) */
  stageRelevance?: Partial<Record<EducationStage, number>>
}

// ---- SKILL GRAPH (prerequisite-based skill network) ----

/** A single skill node in the graph */
export interface SkillNode {
  id: string
  label: string
  /** Human-readable category (e.g. "Programming", "Design", "Data") */
  category: string
  /** Short description of what this skill entails */
  description: string
  /** Estimated hours to reach competency */
  estimatedHours: number
  /** Difficulty level */
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  /** Which education stage/year this is typically taught in */
  typicalYear: { stage: EducationStage; year: number }
  /** Career IDs this skill is relevant to */
  relevantCareers: string[]
  /** Prerequisite skill IDs */
  prerequisites: string[]
  /** Skill IDs that this skill unlocks */
  unlocks: string[]
  /** Free/paid resource URLs */
  resources: ResourceItem[]
}

/** Edge in the skill graph */
export interface SkillEdge {
  from: string   // skill ID
  to: string     // skill ID
  type: 'requires' | 'recommends'
}

/** Full skill graph */
export interface SkillGraph {
  nodes: Map<string, SkillNode>
  edges: SkillEdge[]
}

/** Result of graph traversal for roadmap generation */
export interface TraversalResult {
  nodes: SkillNode[]
  totalHours: number
  estimatedMonths: number
  depth: number
}

// ---- ROADMAP ----

export type RoadmapPhase = 'foundation' | 'core_skills' | 'projects' | 'portfolio' | 'career_entry'

export interface RoadmapStage {
  phase: RoadmapPhase
  phaseLabel: string
  title: string
  description: string
  order: number
  estimatedHours: number
  resources: ResourceItem[]
}

export interface ResourceItem {
  title: string
  url: string
  type: 'video' | 'course' | 'article' | 'project' | 'documentation' | 'platform'
  source: ResourceSource
  isFree: boolean
  priority: number // lower = recommended first
}

export type ResourceSource = 'youtube' | 'github' | 'docs' | 'coursera' | 'kaggle' | 'freecodecamp' | 'khan_academy' | 'medium' | 'udemy' | 'other'

export interface GeneratedRoadmap {
  careerId: string
  careerTitle: string
  cluster: CareerClusterId
  estimatedMonths: number
  phases: RoadmapStage[]
  totalResources: number
  freeResources: number
}

// ---- DISCOVERY MODE (confused user) ----

export interface DiscoveryQuestion {
  id: string
  question: string
  options: DiscoveryOption[]
}

export interface DiscoveryOption {
  label: string
  value: string
  clusters: CareerClusterId[] // which clusters this leans toward
  weight: number              // 0-10 how strongly it points there
}

export interface DiscoveryResult {
  clusters: CareerClusterWithConfidence[]
  recommendedCareers: ScoredCareer[]
  message: string
}

export interface CareerClusterWithConfidence {
  cluster: CareerCluster
  confidence: number // 0-100
}

// ---- ENGINE OUTPUT ----

export interface RecommendationResult {
  input: UserInput
  mode: 'discovery' | 'confused' | 'full'
  clusters: CareerClusterWithConfidence[]
  careers: ScoredCareer[]
  roadmap?: GeneratedRoadmap
  message: string
}

// ---- INTEREST GRAPH ----

export interface InterestNode {
  label: string
  inferredSkills: string[]
  relevantClusters: CareerClusterId[]
  relatedInterests: string[]
}

export interface SkillInference {
  interest: string
  inferredSkills: string[]
  confidence: number // 0-1
}
