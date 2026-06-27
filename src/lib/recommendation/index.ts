// Beacon Recommendation Engine — barrel export
export { generateRecommendations, processDiscoveryAnswers, findUpskillPath, getDiscoveryQuestions } from './engine'
export type { EngineOptions } from './engine'

export { CAREER_ENTRIES, getCareerById, getCareersByCluster } from './career-data'
export type { CareerEntry } from './types'

export { CAREER_CLUSTERS, CLUSTER_LIST, getCluster, getClusterByCareerCategory } from './clusters'
export type { CareerCluster, CareerClusterId, CareerClusterWithConfidence } from './types'

export { inferSkillsFromInterests, getAllInferredSkills, getClusterScoresFromInterests, ALL_INTEREST_LABELS, INTEREST_CATEGORIES, normalizeInterest } from './interest-graph'

export { STREAM_MAP, getStreamRelevance, getStreamLabel } from './stream-mapping'

export { SKILL_NODES, buildSkillGraph, traverseToTargets, getSkillsForCareer, getStageRelevance } from './skill-graph'

export { generateRoadmap, generateRoadmaps } from './roadmap-generator'

export type { AcademicStream, GoalIntent, EducationStage, EducationState, ExperienceLevel, UserInput, ScoredCareer, RecommendationResult, GeneratedRoadmap, RoadmapStage, ResourceItem, CareerScores, DiscoveryQuestion, DiscoveryResult, SkillNode, SkillEdge, SkillGraph, TraversalResult } from './types'
