'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import type { RecommendationResult, GeneratedRoadmap } from '@/lib/recommendation'
import { ClusterBars } from './cluster-bars'
import { CareerCard } from './career-card'
import { RotateCcw, Map, Sparkles, ChevronDown } from 'lucide-react'
import { trackAnalyticsEvent } from '@/components/analytics-tracker'

interface RecommendationResultsProps {
  result: RecommendationResult
  onReset: () => void
  onViewRoadmap?: (roadmap: GeneratedRoadmap) => void
}

export function RecommendationResults({ result, onReset, onViewRoadmap }: RecommendationResultsProps) {
  const [selectedRoadmap, setSelectedRoadmap] = useState<string | null>(null)
  const [clusterOpen, setClusterOpen] = useState(false)

  const handleViewRoadmap = (careerId: string) => {
    setSelectedRoadmap(careerId)
    trackAnalyticsEvent('career.clicked', { careerId })
    fetch('/api/recommendation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'roadmap', careerId }),
    }).then(r => r.json()).then((roadmap: GeneratedRoadmap) => {
      if (onViewRoadmap) onViewRoadmap(roadmap)
    }).catch((err) => {
      console.error('[Recommendation] Roadmap fetch error:', err)
    })
  }

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">Your Career Matches</h2>
          <p className="mt-0.5 text-sm text-[#64748B] dark:text-[#94A3B8]">{result.message}</p>
        </div>
        <button
          onClick={onReset}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-[rgba(15,23,42,0.08)] px-3 py-1.5 text-xs font-medium text-[#64748B] transition-colors hover:bg-[#F1F5F9] dark:border-[rgba(255,255,255,0.08)] dark:hover:bg-[#1E2235]"
        >
          <RotateCcw className="h-3 w-3" />
          Start Over
        </button>
      </motion.div>

      {/* Mode badge + career count */}
      <div className="flex items-center gap-3">
        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
          result.mode === 'confused'
            ? 'bg-[#F59E0B]/10 text-[#F59E0B]'
            : result.mode === 'discovery'
            ? 'bg-[#06b6d4]/10 text-[#06b6d4]'
            : 'bg-[#10B981]/10 text-[#10B981]'
        }`}>
          <Sparkles className="h-3 w-3" />
          {result.mode === 'confused' ? 'Discovery Mode' : result.mode === 'discovery' ? 'Exploring' : 'Full Analysis'}
        </span>
        {result.careers.length > 0 && (
          <span className="text-xs text-[#64748B]">{result.careers.length} careers matched</span>
        )}
      </div>

      {/* Career cards — shown first */}
      {result.careers.length > 0 && (
        <div className="mx-auto w-full max-w-lg space-y-6">
          {result.careers.map((career, i) => (
            <CareerCard
              key={career.career.id}
              career={career}
              rank={i}
              onSelectRoadmap={onViewRoadmap ? handleViewRoadmap : undefined}
            />
          ))}
        </div>
      )}

      {/* Cluster alignment — collapsed by default, less dominant */}
      {result.clusters.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-lg border border-[rgba(15,23,42,0.06)] bg-white px-4 py-3 dark:border-[rgba(255,255,255,0.06)] dark:bg-[#12141E]"
        >
          <button
            onClick={() => setClusterOpen(!clusterOpen)}
            className="flex w-full items-center justify-between gap-2"
          >
            <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Career Cluster Alignment</span>
            <ChevronDown className={`h-3.5 w-3.5 text-[#64748B] transition-transform ${clusterOpen ? 'rotate-180' : ''}`} />
          </button>
          {clusterOpen && (
            <div className="mt-3">
              <ClusterBars clusters={result.clusters} />
            </div>
          )}
        </motion.div>
      )}

      {/* Roadmap preview */}
      {result.roadmap && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-lg border border-gray-200 dark:border-gray-800"
        >
          <div className="flex flex-col gap-1 border-b border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
            <div className="flex items-center gap-2">
              <Map className="h-4 w-4 shrink-0 text-gray-500" />
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {result.roadmap.careerTitle} Roadmap
              </span>
            </div>
            <span className="text-xs text-gray-400">{result.roadmap.estimatedMonths} months / {result.roadmap.freeResources} free resources</span>
          </div>
          {/* Roadmap steps: vertical stepper on mobile, horizontal on desktop */}
          <div className="hidden sm:block overflow-x-auto">
            <div className="flex gap-0 px-4 py-4">
              {result.roadmap.phases.map((phase, i) => (
                <div key={phase.phase} className="flex items-stretch">
                  {i > 0 && (
                    <div className="flex items-center px-2">
                      <div className="h-px w-4 bg-gray-300 dark:bg-gray-600" />
                    </div>
                  )}
                  <div className="flex w-44 shrink-0 flex-col">
                    <div className="mb-1.5 flex items-center gap-2">
                      <div className="flex h-5 w-5 items-center justify-center rounded bg-gray-400 text-[10px] font-bold text-white">
                        {i + 1}
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{phase.phaseLabel}</span>
                    </div>
                    <p className="mb-1 text-xs font-medium leading-tight text-gray-700 dark:text-gray-300">{phase.title}</p>
                    <p className="text-[10px] leading-tight text-gray-400">{phase.estimatedHours}h estimated</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile vertical stepper with arrows */}
          <div className="sm:hidden px-4 py-4">
            {(() => {
              const phases = result.roadmap!.phases
              return phases.map((phase, i) => {
                const isLast = i === phases.length - 1
                return (
                  <div key={phase.phase} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-400 text-[10px] font-bold text-white shrink-0">
                        {i + 1}
                      </div>
                      {!isLast && (
                        <svg className="mt-1.5 h-5 w-5 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                        </svg>
                      )}
                    </div>
                    <div className={isLast ? 'flex-1 min-w-0' : 'pb-5 flex-1 min-w-0'}>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{phase.phaseLabel}</span>
                      <p className="mt-0.5 text-xs font-medium text-gray-700 dark:text-gray-300 leading-tight">{phase.title}</p>
                      <p className="mt-0.5 text-[10px] leading-tight text-gray-400">{phase.estimatedHours}h estimated</p>
                    </div>
                  </div>
                )
              })
            })()}
          </div>
          <div className="border-t border-gray-100 px-4 py-2.5 dark:border-gray-800">
            <a
              href={`/roadmaps?generate=${result.roadmap.careerId}`}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              View full roadmap with resources &nbsp;&rarr;
            </a>
          </div>
        </motion.div>
      )}
    </div>
  )
}
