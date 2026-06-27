'use client'

import { motion } from "framer-motion"
import {
  Award, TrendingUp, TrendingDown, Lightbulb, Target, Briefcase,
  CheckCircle2, AlertCircle, BookOpen, BarChart3, FileText, Layers,
  Star, ArrowRight, Sparkles, Brain, Shield
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

// ─── Types ───

interface AnalysisResult {
  ats_score: number
  summary: string
  strengths: string[]
  weaknesses: string[]
  missing_skills: string[]
  formatting_issues: string[]
  keyword_suggestions: string[]
  career_readiness: 'entry' | 'developing' | 'competitive' | 'strong'
  technical_skills: Record<string, number>
  project_quality: 'weak' | 'moderate' | 'strong' | 'excellent'
  improvement_priorities: { priority: string; action: string; reason: string }[]
  suggested_paths: string[]
  interview_readiness: 'low' | 'medium' | 'high'
  top_5_improvements: string[]
  missing_sections: string[]
  detected_sections: string[]
}

// ─── ATS Score Ring ───

function AtsScoreRing({ score }: { score: number }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const progress = Math.min(100, Math.max(0, score))
  const offset = circumference - (progress / 100) * circumference

  const getColor = (s: number) => {
    if (s >= 80) return '#10B981'
    if (s >= 60) return '#333EA9'
    if (s >= 40) return '#F59E0B'
    return '#EF4444'
  }

  const getLabel = (s: number) => {
    if (s >= 80) return 'Excellent'
    if (s >= 60) return 'Good'
    if (s >= 40) return 'Needs Work'
    return 'Needs Improvement'
  }

  const color = getColor(score)

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width="130" height="130" className="-rotate-90">
          {/* Background circle */}
          <circle
            cx="65" cy="65" r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-[#F1F5F9] dark:text-[#1E293B]"
          />
          {/* Progress circle */}
          <motion.circle
            cx="65" cy="65" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, type: 'spring', stiffness: 200 }}
            className="text-3xl font-bold text-[#0F172A] dark:text-[#F1F5F9]"
          >
            {score}
          </motion.span>
          <span className="text-[10px] font-medium text-[#64748B]">/100</span>
        </div>
      </div>
      <span className="mt-2 text-xs font-semibold" style={{ color }}>{getLabel(score)}</span>
    </div>
  )
}

// ─── Career Readiness Badge ───

function CareerReadinessBadge({ level }: { level: string }) {
  const config: Record<string, { label: string; color: string; icon: any }> = {
    entry: { label: 'Entry Level', color: '#F59E0B', icon: Sparkles },
    developing: { label: 'Developing', color: '#3B82F6', icon: TrendingUp },
    competitive: { label: 'Competitive', color: '#333EA9', icon: Star },
    strong: { label: 'Strong Candidate', color: '#10B981', icon: Award },
  }
  const c = config[level] || config.entry
  const Icon = c.icon

  return (
    <div className="flex items-center gap-2 rounded-xl bg-white dark:bg-[#0F172A] border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] px-4 py-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: `${c.color}15` }}>
        <Icon className="h-4 w-4" style={{ color: c.color }} />
      </div>
      <div>
        <p className="text-xs text-[#64748B]">Career Readiness</p>
        <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]" style={{ color: c.color }}>{c.label}</p>
      </div>
    </div>
  )
}

// ─── Stat Card ───

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: string | number; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-4 transition-all hover:shadow-sm"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}15` }}>
          <Icon className="h-4 w-4" style={{ color }} />
        </div>
        <div>
          <p className="text-xs text-[#64748B]">{label}</p>
          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{value}</p>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Skill Bars ───

function SkillBars({ skills }: { skills: Record<string, number> }) {
  const entries = Object.entries(skills).sort((a, b) => b[1] - a[1]).slice(0, 12)
  if (entries.length === 0) return null

  return (
    <div className="space-y-2.5">
      <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-2">
        <BarChart3 className="h-4 w-4 text-[#333EA9]" />
        Technical Skills
      </h4>
      <div className="space-y-2">
        {entries.map(([skill, level], i) => (
          <motion.div
            key={skill}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-xs text-[#0F172A] dark:text-[#F1F5F9]">{skill}</span>
              <span className="text-[10px] text-[#64748B]">{level}/10</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#F1F5F9] dark:bg-[#1E293B]">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: level >= 7
                    ? 'linear-gradient(90deg, #333EA9, #6366F1)'
                    : level >= 4
                      ? 'linear-gradient(90deg, #3B82F6, #60A5FA)'
                      : 'linear-gradient(90deg, #94A3B8, #CBD5E1)',
                }}
                initial={{ width: 0 }}
                animate={{ width: `${(level / 10) * 100}%` }}
                transition={{ duration: 0.8, delay: 0.2 + i * 0.05, ease: 'easeOut' }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// ─── Improvement Priorities ───

function ImprovementList({ items }: { items: { priority: string; action: string; reason: string }[] }) {
  if (items.length === 0) return null

  const priorityColor = (p: string) => {
    switch (p) {
      case 'high': return { bg: '#EF4444', bgLight: '#FEF2F2' }
      case 'medium': return { bg: '#F59E0B', bgLight: '#FFFBEB' }
      case 'low': return { bg: '#3B82F6', bgLight: '#EFF6FF' }
      default: return { bg: '#64748B', bgLight: '#F8FAFC' }
    }
  }

  return (
    <div className="space-y-2.5">
      <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-2">
        <Target className="h-4 w-4 text-[#333EA9]" />
        Improvement Priorities
      </h4>
      <div className="space-y-2">
        {items.map((item, i) => {
          const pc = priorityColor(item.priority)
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-3.5"
            >
              <div className="flex items-start gap-3">
                <div
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold text-white"
                  style={{ backgroundColor: pc.bg }}
                >
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">{item.action}</p>
                  <p className="text-xs text-[#64748B] mt-0.5">{item.reason}</p>
                </div>
                <Badge
                  variant="outline"
                  className="shrink-0 text-[10px] uppercase"
                  style={{
                    color: pc.bg,
                    borderColor: `${pc.bg}30`,
                    backgroundColor: `${pc.bg}10`,
                  }}
                >
                  {item.priority}
                </Badge>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Tag Cloud ───

function TagCloud({ items, label, icon: Icon, color, empty }: { items: string[]; label: string; icon: any; color: string; empty?: string }) {
  return (
    <div className="space-y-2.5">
      <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-2">
        <Icon className="h-4 w-4" style={{ color }} />
        {label}
      </h4>
      {items.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              className="inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-medium"
              style={{
                backgroundColor: `${color}12`,
                color: color,
                borderColor: `${color}20`,
              }}
            >
              {item}
            </motion.span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#94A3B8] italic">{empty || 'None identified'}</p>
      )}
    </div>
  )
}

// ─── Checklist ───

function Checklist({ items, label, icon: Icon }: { items: string[]; label: string; icon: any; color?: string }) {
  if (items.length === 0) return null

  return (
    <div className="space-y-2.5">
      <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-2">
        <Icon className="h-4 w-4 text-[#333EA9]" />
        {label}
      </h4>
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-start gap-2 rounded-lg px-3 py-2"
          >
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#333EA9]" />
            <span className="text-sm text-[#0F172A] dark:text-[#F1F5F9]">{item}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// ─── Sections Display ───

function SectionsDisplay({ detected, missing }: { detected: string[]; missing: string[] }) {
  if (detected.length === 0 && missing.length === 0) return null

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Detected Sections</h4>
        <div className="flex flex-wrap gap-1.5">
          {detected.map((s, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 rounded-lg bg-[#10B981]/10 px-2.5 py-1 text-xs font-medium text-[#10B981]"
            >
              <CheckCircle2 className="h-3 w-3" />
              {s}
            </span>
          ))}
          {detected.length === 0 && <span className="text-xs text-[#94A3B8] italic">No standard sections detected</span>}
        </div>
      </div>
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Missing Sections</h4>
        <div className="flex flex-wrap gap-1.5">
          {missing.map((s, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 rounded-lg bg-[#F59E0B]/10 px-2.5 py-1 text-xs font-medium text-[#F59E0B]"
            >
              <AlertCircle className="h-3 w-3" />
              {s}
            </span>
          ))}
          {missing.length === 0 && <span className="text-xs text-[#94A3B8] italic">All standard sections present</span>}
        </div>
      </div>
    </div>
  )
}

// ─── Main Dashboard ───

interface AnalysisDashboardProps {
  analysis: AnalysisResult
  filename: string
  analyzedAt: string
}

export function AnalysisDashboard({ analysis, filename, analyzedAt }: AnalysisDashboardProps) {
  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    } catch { return d }
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={item} className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-[#333EA9]/10 text-[#333EA9] border-0 text-xs">
              <Brain className="mr-1 h-3 w-3" /> AI-Powered Analysis
            </Badge>
            <Badge variant="outline" className="text-[10px] text-[#64748B]">
              {formatDate(analyzedAt)}
            </Badge>
          </div>
          <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            {filename}
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Shield className="h-3 w-3 text-[#10B981]" />
          Processed privately via your API key
        </div>
      </motion.div>

      {/* ATS Score + Quick Stats Row */}
      <motion.div variants={item} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A] p-5 lg:col-span-1">
          <AtsScoreRing score={analysis.ats_score} />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:col-span-2">
          <CareerReadinessBadge level={analysis.career_readiness} />
          <StatCard
            icon={Briefcase}
            label="Interview Readiness"
            value={analysis.interview_readiness.charAt(0).toUpperCase() + analysis.interview_readiness.slice(1)}
            color={
              analysis.interview_readiness === 'high' ? '#10B981' :
              analysis.interview_readiness === 'medium' ? '#F59E0B' : '#EF4444'
            }
          />
          <StatCard
            icon={Award}
            label="Project Quality"
            value={analysis.project_quality.charAt(0).toUpperCase() + analysis.project_quality.slice(1)}
            color={
              analysis.project_quality === 'excellent' ? '#10B981' :
              analysis.project_quality === 'strong' ? '#333EA9' :
              analysis.project_quality === 'moderate' ? '#F59E0B' : '#EF4444'
            }
          />
          <StatCard
            icon={Layers}
            label="Sections Found"
            value={analysis.detected_sections.length}
            color="#333EA9"
          />
        </div>
        <div className="rounded-2xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A] p-5 lg:col-span-2">
          <p className="text-xs text-[#64748B] mb-1">Summary</p>
          <p className="text-sm text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed">{analysis.summary}</p>
        </div>
      </motion.div>

      {/* Strengths & Weaknesses */}
      <motion.div variants={item} className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#10B981]/10">
              <TrendingUp className="h-4 w-4 text-[#10B981]" />
            </div>
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Strengths</h3>
          </div>
          <ul className="space-y-2">
            {analysis.strengths.length > 0 ? analysis.strengths.map((s, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-2 text-sm text-[#0F172A] dark:text-[#F1F5F9]"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                {s}
              </motion.li>
            )) : (
              <li className="text-sm text-[#94A3B8] italic">No specific strengths identified</li>
            )}
          </ul>
        </div>
        <div className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EF4444]/10">
              <TrendingDown className="h-4 w-4 text-[#EF4444]" />
            </div>
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Weaknesses</h3>
          </div>
          <ul className="space-y-2">
            {analysis.weaknesses.length > 0 ? analysis.weaknesses.map((w, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-2 text-sm text-[#0F172A] dark:text-[#F1F5F9]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
                {w}
              </motion.li>
            )) : (
              <li className="text-sm text-[#94A3B8] italic">No specific weaknesses identified</li>
            )}
          </ul>
        </div>
      </motion.div>

      {/* Sections */}
      <motion.div variants={item} className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-5">
        <SectionsDisplay detected={analysis.detected_sections} missing={analysis.missing_sections} />
      </motion.div>

      {/* Two-column: Skills + Priorities */}
      <motion.div variants={item} className="grid gap-6 lg:grid-cols-2">
        {/* Technical Skills */}
        <div className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-5">
          <SkillBars skills={analysis.technical_skills} />
        </div>

        {/* Improvement Priorities */}
        <div className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-5">
          <ImprovementList items={analysis.improvement_priorities} />
        </div>
      </motion.div>

      {/* Top 5 Improvements */}
      <motion.div variants={item} className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-5">
        <Checklist items={analysis.top_5_improvements} label="Top 5 Immediate Improvements" icon={Star} />
      </motion.div>

      {/* Three-column: Tags */}
      <motion.div variants={item} className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-5">
          <TagCloud
            items={analysis.missing_skills}
            label="Missing Skills"
            icon={AlertCircle}
            color="#EF4444"
            empty="All key skills detected"
          />
        </div>
        <div className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-5">
          <TagCloud
            items={analysis.keyword_suggestions}
            label="Keyword Suggestions"
            icon={Lightbulb}
            color="#F59E0B"
            empty="No keyword suggestions"
          />
        </div>
        <div className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-5">
          <TagCloud
            items={analysis.formatting_issues}
            label="Formatting Issues"
            icon={FileText}
            color="#F59E0B"
            empty="Formatting looks clean"
          />
        </div>
      </motion.div>

      {/* Career Paths */}
      {analysis.suggested_paths.length > 0 && (
        <motion.div variants={item} className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#333EA9]/10">
              <Briefcase className="h-4 w-4 text-[#333EA9]" />
            </div>
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Suggested Career Paths</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis.suggested_paths.map((path, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#333EA9]/10 to-[#99B4E4]/10 px-3 py-1.5 text-sm text-[#333EA9]"
              >
                <ArrowRight className="h-3 w-3" />
                {path}
              </motion.span>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
