'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { ScoredCareer } from '@/lib/recommendation'
import { CAREER_CLUSTERS } from '@/lib/recommendation'
import { Clock, DollarSign, TrendingUp, Award, BarChart3, ChevronDown } from 'lucide-react'

interface CareerCardProps {
  career: ScoredCareer
  rank: number
  onSelectRoadmap?: (careerId: string) => void
}

const DEMAND_LABELS = {
  very_high: 'Very High Demand',
  high: 'High Demand',
  medium: 'Medium Demand',
  low: 'Low Demand',
}

const DIFF_LABELS = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

export function CareerCard({ career, rank, onSelectRoadmap }: CareerCardProps) {
  const { career: entry, scores, cluster } = career
  const clusterInfo = CAREER_CLUSTERS[cluster]
  const [showDetails, setShowDetails] = useState(false)

  const isTopMatch = rank === 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: rank * 0.08 }}
      className={
        "group relative w-full rounded-xl bg-white shadow-sm transition-all dark:bg-[#12141E] " +
        (isTopMatch
          ? "border border-[#333EA9]/20 ring-1 ring-[#333EA9]/10 dark:border-[#4A56C9]/30 dark:ring-[#4A56C9]/20"
          : "border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)]")
      }
    >
      {/* Top accent bar */}
      <div className="h-1 w-full rounded-t-xl" style={{ backgroundColor: clusterInfo.color }} />

      <div className="px-4 py-3.5 sm:px-5 sm:py-4">
        {/* Header row: title + score */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: clusterInfo.color }} />
              <h3 className="truncate text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">{entry.title}</h3>
              {isTopMatch && <Award className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />}
            </div>
            <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B] dark:text-[#94A3B8]">{entry.description}</p>
          </div>
          {/* Score ring */}
          <div className="flex shrink-0 flex-col items-center">
            <div className="relative flex h-12 w-12 items-center justify-center sm:h-14 sm:w-14">
              <svg viewBox="0 0 56 56" className="absolute h-12 w-12 -rotate-90 sm:h-14 sm:w-14">
                <circle cx="28" cy="28" r="22" fill="none" stroke="currentColor" strokeWidth="4"
                  className="text-[#E2E8F0] dark:text-[#1E2235]" />
                <motion.circle
                  cx="28" cy="28" r="22" fill="none" stroke={clusterInfo.color} strokeWidth="4" strokeLinecap="round"
                  strokeDasharray={138.23}
                  initial={{ strokeDashoffset: 138.23 }}
                  animate={{ strokeDashoffset: 138.23 * (1 - scores.overall / 100) }}
                  transition={{ duration: 1, delay: 0.3 }}
                />
              </svg>
              <span className="text-xs font-bold sm:text-sm" style={{ color: clusterInfo.color }}>{scores.overall}%</span>
            </div>
          </div>
        </div>

        {/* Key metrics row */}
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <span className="inline-flex items-center gap-1">
            <DollarSign className="h-3 w-3" />
            ${(entry.salaryMin / 1000).toFixed(0)}k-${(entry.salaryMax / 1000).toFixed(0)}k
          </span>
          <span className="text-[#CBD5E1] dark:text-[#334155]">|</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {entry.estimatedMonths}mo
          </span>
          <span className="text-[#CBD5E1] dark:text-[#334155]">|</span>
          <span className="inline-flex items-center gap-1">
            <BarChart3 className="h-3 w-3" />
            {DIFF_LABELS[entry.difficulty]}
          </span>
          <span className="text-[#CBD5E1] dark:text-[#334155]">|</span>
          <span className="inline-flex items-center gap-1 font-medium" style={{ color: clusterInfo.color }}>
            <TrendingUp className="h-3 w-3" />
            {DEMAND_LABELS[entry.demandLevel]}
          </span>
        </div>

        {/* Skills */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {entry.skillsRequired.slice(0, 4).map(s => (
            <span key={s}
              className="rounded-md bg-[#333EA9]/5 px-2 py-0.5 text-[10px] font-medium text-[#333EA9] dark:bg-[#4A56C9]/10 dark:text-[#6B7EE0]"
            >
              {s}
            </span>
          ))}
          {entry.skillsRequired.length > 4 && (
            <span className="rounded-md px-2 py-0.5 text-[10px] text-[#94A3B8]">+{entry.skillsRequired.length - 4}</span>
          )}
        </div>

        {/* View Details toggle */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="mb-3 flex w-full items-center justify-center gap-1 rounded-lg border border-[rgba(15,23,42,0.06)] bg-[#F8FAFC] py-1.5 text-[10px] font-medium text-[#64748B] transition-colors hover:bg-[#F1F5F9] dark:border-[rgba(255,255,255,0.04)] dark:bg-[#0B0D14] dark:text-[#94A3B8] dark:hover:bg-[#1E2235]"
        >
          <ChevronDown className={`h-3 w-3 transition-transform ${showDetails ? 'rotate-180' : ''}`} />
          {showDetails ? 'Hide Scores' : 'View Score Breakdown'}
        </button>

        {/* Expandable score details */}
        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: 'Interest', value: scores.interestMatch, color: '#06b6d4' },
                  { label: 'Subject', value: scores.subjectMatch, color: '#22c55e' },
                  { label: 'Difficulty', value: scores.difficultyMatch, color: '#eab308' },
                  { label: 'Salary Fit', value: scores.salaryFit, color: '#a855f7' },
                ].map(s => (
                  <div key={s.label} className="rounded-lg bg-[#F8FAFC] px-2 py-1.5 text-center dark:bg-[#0B0D14]">
                    <div className="text-[10px] font-medium text-[#64748B] dark:text-[#94A3B8]">{s.label}</div>
                    <div className="text-xs font-bold" style={{ color: s.color }}>{s.value}%</div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action button */}
        {onSelectRoadmap && (
          <button
            onClick={() => onSelectRoadmap(entry.id)}
            className="w-full rounded-lg bg-[#333EA9] py-2 text-xs font-semibold text-white transition-all hover:bg-[#2A3399] active:bg-[#232B80]"
          >
            View Roadmap
          </button>
        )}
      </div>
    </motion.div>
  )
}
