import type { GeneratedRoadmap, RoadmapStage, SkillNode, EducationState, CareerEntry } from './types'
import { CAREER_ENTRIES } from './career-data'
import { SKILL_NODES, buildSkillGraph, traverseToTargets, getSkillsForCareer, getStageRelevance, difficultyToStage } from './skill-graph'
import { getPhaseResources, getProjectIdeas } from './resource-aggregator'

// ===================================================================
// Graph-based roadmap generator
//
// Instead of generating fixed 5-phase templates per career, this
// performs BFS traversal over the skill graph: given an education
// state and career target, it finds the shortest valid path through
// prerequisite-constrained skill nodes, then organizes them into
// learning phases.
// ===================================================================

interface PhaseDefinition {
  phase: RoadmapStage['phase']
  label: string
  description: string
  hourRatio: number
}

const PHASES: PhaseDefinition[] = [
  { phase: 'foundation', label: 'Foundation', description: 'Build fundamental knowledge with free, low-barrier resources.', hourRatio: 0.20 },
  { phase: 'core_skills', label: 'Core Skills', description: 'Develop the main domain-specific skills required for this career.', hourRatio: 0.30 },
  { phase: 'projects', label: 'Projects', description: 'Apply skills to real-world projects that build experience.', hourRatio: 0.25 },
  { phase: 'portfolio', label: 'Portfolio', description: 'Create proof of work that demonstrates abilities to employers.', hourRatio: 0.15 },
  { phase: 'career_entry', label: 'Career Entry', description: 'Prepare for jobs, internships, and professional certifications.', hourRatio: 0.10 },
]

/**
 * Generate a roadmap for a given career using graph traversal.
 * If education state is provided, the graph traversal respects
 * year-stage filters.
 */
export function generateRoadmap(
  careerId: string,
  educationState?: EducationState | null,
  estimatedMonths?: number
): GeneratedRoadmap {
  const career = CAREER_ENTRIES.find(c => c.id === careerId)
  if (!career) {
    return generateFallbackRoadmap(careerId)
  }

  const months = estimatedMonths || career.estimatedMonths
  const totalHours = months * 30

  // Phase 1: Get graph-traversed skill nodes for this career
  const targetSkills = getSkillsForCareer(careerId)

  let skillNodes: SkillNode[] = []

  if (targetSkills.length > 0) {
    const result = traverseToTargets({
      targetSkills,
      maxNodes: 15,
      educationStage: educationState?.stage,
      educationYear: educationState?.year,
    })
    skillNodes = result.nodes
  }

  // If graph traversal returned nothing useful, fall back to skill-based phases
  const skills = career.skillsRequired

  const phases: RoadmapStage[] = PHASES.map((phaseDef, index) => {
    const phaseHours = Math.round(totalHours * phaseDef.hourRatio)
    return buildPhase(career, phaseDef, index + 1, phaseHours, skills, skillNodes, educationState)
  })

  const allResources = phases.flatMap(p => p.resources)
  const freeCount = allResources.filter(r => r.isFree).length

  return {
    careerId: career.id,
    careerTitle: career.title,
    cluster: career.cluster,
    estimatedMonths: months,
    phases,
    totalResources: allResources.length,
    freeResources: freeCount,
  }
}

function buildPhase(
  career: CareerEntry,
  phaseDef: PhaseDefinition,
  order: number,
  hours: number,
  skills: string[],
  skillNodes: SkillNode[],
  educationState?: EducationState | null
): RoadmapStage {
  switch (phaseDef.phase) {
    case 'foundation':
      return buildFoundationPhase(career, phaseDef, order, hours, skills, skillNodes, educationState)
    case 'core_skills':
      return buildCoreSkillsPhase(career, phaseDef, order, hours, skills, skillNodes)
    case 'projects':
      return buildProjectsPhase(career, phaseDef, order, hours)
    case 'portfolio':
      return buildPortfolioPhase(career, phaseDef, order, hours)
    case 'career_entry':
      return buildCareerEntryPhase(career, phaseDef, order, hours)
  }
}

function buildFoundationPhase(
  career: CareerEntry,
  phaseDef: PhaseDefinition,
  order: number,
  hours: number,
  skills: string[],
  skillNodes: SkillNode[],
  educationState?: EducationState | null
): RoadmapStage {
  // Use graph nodes if available (prerequisites, found early), else fallback
  const graphNodes = skillNodes.filter(n => n.difficulty === 'beginner' || n.typicalYear.stage === 'school' || n.typicalYear.stage === 'ug' && n.typicalYear.year <= 1)
  const foundationSkills = graphNodes.length > 0
    ? graphNodes.slice(0, 4).map(n => n.label)
    : skills.slice(0, Math.min(3, skills.length))

  const resources = graphNodes.length > 0
    ? graphNodes.slice(0, 3).flatMap(n => n.resources.length > 0 ? n.resources.slice(0, 2) : getPhaseResources([n.label], 2))
    : getPhaseResources(foundationSkills, 6)

  // Education-aware title
  const yearContext = educationState
    ? `for ${educationState.stage === 'school' ? 'Class ' + educationState.year : educationState.stage.toUpperCase() + ' Year ' + educationState.year}`
    : ''

  return {
    phase: phaseDef.phase,
    phaseLabel: phaseDef.label,
    title: `Learn the basics of ${foundationSkills.slice(0, 3).join(', ')}`,
    description: `Build a strong foundation in core concepts suitable ${yearContext}. Focus on understanding fundamentals before moving to advanced topics. Approximately ${hours} hours of structured learning.`,
    order,
    estimatedHours: hours,
    resources,
  }
}

function buildCoreSkillsPhase(
  career: CareerEntry,
  phaseDef: PhaseDefinition,
  order: number,
  hours: number,
  skills: string[],
  skillNodes: SkillNode[]
): RoadmapStage {
  // Use intermediate graph nodes
  const graphNodes = skillNodes.filter(n => n.difficulty === 'intermediate' || n.difficulty === 'advanced')
  const coreLabels = graphNodes.length > 0
    ? graphNodes.slice(0, 4).map(n => n.label)
    : skills.slice(Math.min(2, skills.length), Math.min(6, skills.length))

  const resources = graphNodes.length > 0
    ? graphNodes.slice(0, 4).flatMap(n => n.resources.length > 0 ? n.resources.slice(0, 2) : getPhaseResources([n.label], 2))
    : getPhaseResources(coreLabels, 5)

  return {
    phase: phaseDef.phase,
    phaseLabel: phaseDef.label,
    title: `Master ${coreLabels.slice(0, 3).join(', ')}`,
    description: `Develop the core skills required for ${career.title}. Build practical proficiency through hands-on practice, exercises, and real-world application.`,
    order,
    estimatedHours: hours,
    resources,
  }
}

function buildProjectsPhase(
  career: CareerEntry,
  phaseDef: PhaseDefinition,
  order: number,
  hours: number
): RoadmapStage {
  const projects = getProjectIdeas(career.title)
  const projectCount = Math.min(projects.length, 3)

  return {
    phase: phaseDef.phase,
    phaseLabel: phaseDef.label,
    title: `Build ${projectCount} real-world projects`,
    description: `Apply skills by building real projects. Start simple and increase complexity. Each project should take approximately ${Math.round(hours / Math.max(projectCount, 1))} hours to complete.`,
    order,
    estimatedHours: hours,
    resources: projects.slice(0, 3).map((p, i) => ({
      title: `Project ${i + 1}: ${p.title}`,
      url: '',
      type: 'project' as const,
      source: 'other' as const,
      isFree: true,
      priority: i + 1,
    })),
  }
}

function buildPortfolioPhase(
  career: CareerEntry,
  phaseDef: PhaseDefinition,
  order: number,
  hours: number
): RoadmapStage {
  return {
    phase: phaseDef.phase,
    phaseLabel: phaseDef.label,
    title: `Create your ${career.title} portfolio`,
    description: `Showcase your best projects on GitHub, create a portfolio website, and document your learning journey. A strong portfolio is the most effective job application asset.`,
    order,
    estimatedHours: hours,
    resources: [
      { title: 'Build a Portfolio Website (GitHub Pages)', url: 'https://pages.github.com/', type: 'project', source: 'github', isFree: true, priority: 1 },
      { title: 'Write Case Studies for Each Project', url: '', type: 'article', source: 'medium', isFree: true, priority: 2 },
      { title: 'Clean Up GitHub Profile', url: 'https://github.com/', type: 'project', source: 'github', isFree: true, priority: 3 },
      { title: 'Create Your LinkedIn Profile', url: 'https://linkedin.com', type: 'article', source: 'other', isFree: true, priority: 4 },
    ],
  }
}

function buildCareerEntryPhase(
  career: CareerEntry,
  phaseDef: PhaseDefinition,
  order: number,
  hours: number
): RoadmapStage {
  return {
    phase: phaseDef.phase,
    phaseLabel: phaseDef.label,
    title: `Get ready for ${career.title} positions`,
    description: `Prepare your resume, practice interviews, and apply for internships or entry-level positions. Target companies aligned with your career goals.`,
    order,
    estimatedHours: hours,
    resources: [
      { title: 'Write an ATS-friendly Resume', url: '', type: 'article', source: 'medium', isFree: true, priority: 1 },
      { title: 'Practice Mock Interviews', url: '', type: 'project', source: 'other', isFree: true, priority: 2 },
      { title: 'Apply to 10+ Internships or Jobs', url: '', type: 'article', source: 'other', isFree: true, priority: 3 },
      { title: 'Network on LinkedIn', url: 'https://linkedin.com', type: 'article', source: 'other', isFree: true, priority: 4 },
      ...(career.skillsRequired.some(s => ['AWS', 'Python', 'JavaScript'].includes(s))
        ? [{ title: 'Earn a Relevant Certification', url: '', type: 'course' as const, source: 'coursera' as const, isFree: false, priority: 5 }]
        : []),
    ],
  }
}

function generateFallbackRoadmap(careerTitle: string): GeneratedRoadmap {
  return {
    careerId: 'unknown',
    careerTitle: careerTitle || 'Custom Career Path',
    cluster: 'tech_builder',
    estimatedMonths: 6,
    phases: PHASES.map((phaseDef, index) => ({
      phase: phaseDef.phase,
      phaseLabel: phaseDef.label,
      title: phaseDef.label,
      description: phaseDef.description,
      order: index + 1,
      estimatedHours: 30,
      resources: [],
    })),
    totalResources: 0,
    freeResources: 0,
  }
}

/**
 * Generate roadmaps for multiple careers
 */
export function generateRoadmaps(
  careerIds: string[],
  educationState?: EducationState | null,
  limit: number = 3
): GeneratedRoadmap[] {
  return careerIds.slice(0, limit).map(id => generateRoadmap(id, educationState))
}
