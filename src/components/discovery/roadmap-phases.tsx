'use client'

import type { GeneratedRoadmap, RoadmapStage, ResourceItem } from '@/lib/recommendation'
import { ExternalLink, BookOpen, GraduationCap, Code, Globe, FileText } from 'lucide-react'

interface RoadmapPhasesProps {
  roadmap: GeneratedRoadmap
}

const PHASE_COLORS: Record<string, string> = {
  foundation: '#2563eb',
  core_skills: '#1e40af',
  projects: '#059669',
  portfolio: '#d97706',
  career_entry: '#7c3aed',
}

function YouTubeSmall() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

function GitHubSmall() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  )
}

const RESOURCE_ICONS: Record<string, React.ReactNode> = {
  youtube: <YouTubeSmall />,
  github: <GitHubSmall />,
  docs: <BookOpen className="h-3.5 w-3.5" />,
  freecodecamp: <Code className="h-3.5 w-3.5" />,
  kaggle: <GraduationCap className="h-3.5 w-3.5" />,
  khan_academy: <GraduationCap className="h-3.5 w-3.5" />,
  coursera: <BookOpen className="h-3.5 w-3.5" />,
  medium: <FileText className="h-3.5 w-3.5" />,
  other: <Globe className="h-3.5 w-3.5" />,
}

export function RoadmapPhases({ roadmap }: RoadmapPhasesProps) {
  return (
    <div>
      {/* Header */}
      <div className="mb-6 border-b border-gray-200 dark:border-gray-800 pb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{roadmap.careerTitle} Roadmap</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {roadmap.estimatedMonths} months across {roadmap.phases.length} phases
          <span className="mx-2 text-gray-300">|</span>
          {roadmap.freeResources} of {roadmap.totalResources} resources are free
        </p>
      </div>

      {/* Desktop: card layout */}
      <div className="hidden sm:block space-y-3">
        {roadmap.phases.map((phase, index) => (
          <PhaseCard key={phase.phase} phase={phase} index={index} color={PHASE_COLORS[phase.phase] || '#6b7280'} />
        ))}
      </div>

      {/* Mobile: vertical stepper with arrows */}
      <div className="sm:hidden">
        {roadmap.phases.map((phase, index) => {
          const isLast = index === roadmap.phases.length - 1
          return (
            <div key={phase.phase} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shrink-0"
                  style={{ backgroundColor: PHASE_COLORS[phase.phase] || '#6b7280' }}
                >
                  {index + 1}
                </div>
                {!isLast && (
                  <svg className="mt-1.5 h-5 w-5 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                )}
              </div>
              <div className={isLast ? 'pb-0 flex-1 min-w-0' : 'pb-6 flex-1 min-w-0'}>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400" style={{ color: PHASE_COLORS[phase.phase] }}>{phase.phaseLabel}</span>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-tight">{phase.title}</h3>
                <p className="text-xs text-gray-400 mt-0.5 mb-2">{phase.estimatedHours}h · {phase.description}</p>

                {/* Resources */}
                {phase.resources.length > 0 && (
                  <div className="mt-1">
                    {phase.resources.map((r, i) => (
                      <MobileResourceRow key={i} resource={r} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PhaseCard({ phase, index, color }: { phase: RoadmapStage; index: number; color: string }) {
  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
      <div className="flex">
        {/* Phase number */}
        <div className="flex items-start p-4 pr-3">
          <div
            className="flex h-7 w-7 items-center justify-center rounded text-xs font-bold text-white shrink-0"
            style={{ backgroundColor: color }}
          >
            {index + 1}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 pl-0">
          <div className="flex items-center justify-between mb-1">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400" style={{ color }}>{phase.phaseLabel}</span>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{phase.title}</h3>
            </div>
            <span className="text-xs text-gray-400 shrink-0 ml-3">{phase.estimatedHours}h</span>
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{phase.description}</p>

          {/* Resources */}
          {phase.resources.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-2">Resources</p>
              <div className="space-y-1">
                {phase.resources.map((r, i) => (
                  <ResourceRow key={i} resource={r} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function MobileResourceRow({ resource }: { resource: ResourceItem }) {
  const icon = RESOURCE_ICONS[resource.source] || <Globe className="h-3.5 w-3.5" />
  const sourceLabel = resource.source.charAt(0).toUpperCase() + resource.source.slice(1)

  return (
    <div className="flex items-center gap-2 py-1">
      <span className="shrink-0 text-gray-400">{icon}</span>
      <div className="flex-1 min-w-0">
        <span className="text-xs text-gray-600 dark:text-gray-400 truncate block">{resource.title}</span>
        <span className="text-[10px] text-gray-400">
          {sourceLabel}
          {resource.isFree && <span className="ml-1 text-green-600 dark:text-green-400">Free</span>}
        </span>
      </div>
      {resource.url && (
        <a href={resource.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-gray-400 hover:text-gray-600">
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  )
}

function ResourceRow({ resource }: { resource: ResourceItem }) {
  const icon = RESOURCE_ICONS[resource.source] || <Globe className="h-3.5 w-3.5" />
  const sourceLabel = resource.source.charAt(0).toUpperCase() + resource.source.slice(1)

  return (
    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-gray-50 dark:hover:bg-gray-900">
      <span className="shrink-0 text-gray-400">{icon}</span>
      <div className="flex-1 min-w-0">
        <span className="text-xs text-gray-700 dark:text-gray-300 truncate block">{resource.title}</span>
        <span className="text-[10px] text-gray-400">
          {sourceLabel}
          {resource.isFree && <span className="ml-1.5 text-green-600 dark:text-green-400">Free</span>}
        </span>
      </div>
      {resource.url && (
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  )
}
