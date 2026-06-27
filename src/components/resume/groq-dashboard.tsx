'use client'

import { motion } from "framer-motion"
import { AlertCircle, CheckCircle2, Sparkles, Download, ArrowLeft } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface GroqResult {
  score: number
  missingKeywords: string[]
  summary: string
}

interface GroqDashboardProps {
  result: GroqResult
  filename: string
  analyzedAt: string
  jobDescription?: string
  onReset: () => void
}

function ScoreGauge({ score }: { score: number }) {
  const R = 70
  const C = 2 * Math.PI * R
  const filled = Math.max(0, Math.min(100, score))
  const dash = (filled / 100) * C

  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : score >= 40 ? '#f97316' : '#ef4444'
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Work'

  return (
    <div className="flex flex-col items-center relative">
      <svg width="180" height="180" viewBox="0 0 180 180" style={{ filter: `drop-shadow(0 0 20px ${color}33)` }}>
        {/* Background ring */}
        <circle cx="90" cy="90" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="12" />
        {/* Filled arc — starts at 12 o'clock, goes clockwise */}
        <motion.circle
          cx="90" cy="90" r={R}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${C}`}
          strokeDashoffset={0}
          initial={{ strokeDasharray: `0 ${C}` }}
          animate={{ strokeDasharray: `${dash} ${C}` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          transform="rotate(-90 90 90)"
        />
      </svg>
      {/* Score text centered over the gauge */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
          className="text-4xl font-bold text-[#0F172A] dark:text-[#F1F5F9]"
        >
          {filled}
        </motion.span>
        <span className="text-xs text-[#64748B]">/ 100</span>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-1 text-[10px] font-semibold uppercase tracking-wider"
          style={{ color }}
        >
          {label}
        </motion.span>
      </div>
    </div>
  )
}

function parseSummarySections(summary: string) {
  const sections: { title: string; content: string; type: 'strength' | 'gap' | 'fix' | 'medium' | 'long' | 'tip' | 'keyword' }[] = []

  const strengthMatch = summary.match(/STRENGTHS:\s*([\s\S]*?)(?=\n\s*(?:GAPS:|$))/)
  const gapsMatch = summary.match(/GAPS:\s*([\s\S]*?)(?=\n\s*(?:QUICK FIXES|$))/)
  const quickMatch = summary.match(/QUICK FIXES[^:]*:\s*([\s\S]*?)(?=\n\s*(?:MEDIUM-TERM|$))/)
  const mediumMatch = summary.match(/MEDIUM-TERM[^:]*:\s*([\s\S]*?)(?=\n\s*(?:LONG-TERM|$))/)
  const longMatch = summary.match(/LONG-TERM[^:]*:\s*([\s\S]*?)(?=\n\s*(?:RESUME TIP|$))/)
  const tipMatch = summary.match(/RESUME TIP:\s*([\s\S]*?)(?=\n\s*(?:KEYWORD STRATEGY|$))/)
  const keywordMatch = summary.match(/KEYWORD STRATEGY:\s*([\s\S]*?)$/)

  if (strengthMatch) sections.push({ title: 'Strengths', content: strengthMatch[1].trim(), type: 'strength' })
  if (gapsMatch) sections.push({ title: 'Gaps', content: gapsMatch[1].trim(), type: 'gap' })
  if (quickMatch) sections.push({ title: 'Quick Fixes', content: quickMatch[1].trim(), type: 'fix' })
  if (mediumMatch) sections.push({ title: 'Medium Term', content: mediumMatch[1].trim(), type: 'medium' })
  if (longMatch) sections.push({ title: 'Long Term', content: longMatch[1].trim(), type: 'long' })
  if (tipMatch) sections.push({ title: 'Resume Tip', content: tipMatch[1].trim(), type: 'tip' })
  if (keywordMatch) sections.push({ title: 'Keyword Strategy', content: keywordMatch[1].trim(), type: 'keyword' })

  return sections
}

function SummarySection({ section, index }: { section: { title: string; content: string; type: string }; index: number }) {
  const config: Record<string, { icon: string; color: string; bg: string }> = {
    strengths: { icon: '✅', color: '#22c55e', bg: '#22c55e10' },
    gaps: { icon: '❌', color: '#ef4444', bg: '#ef444410' },
    fix: { icon: '⚡', color: '#f59e0b', bg: '#f59e0b10' },
    medium: { icon: '🔧', color: '#3b82f6', bg: '#3b82f610' },
    long: { icon: '🎯', color: '#8b5cf6', bg: '#8b5cf610' },
    tip: { icon: '💡', color: '#06b6d4', bg: '#06b6d410' },
    keyword: { icon: '🔑', color: '#ec4899', bg: '#ec489910' },
  }

  const c = config[section.type] || { icon: '📌', color: '#64748B', bg: 'transparent' }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="rounded-xl border border-white/10 bg-[#1c2330] p-5"
    >
      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-200 mb-3">
        <span>{c.icon}</span>
        {section.title}
      </h3>
      <div className="text-sm text-slate-300/80 leading-relaxed whitespace-pre-line">
        {section.content.split('\n').map((line, i) => {
          const isBullet = line.trim().startsWith('-')
          const cleanLine = line.replace(/^-\s*/, '').trim()
          if (!cleanLine) return null
          if (isBullet) {
            return (
              <div key={i} className="flex items-start gap-2 mb-1.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                <span>{cleanLine}</span>
              </div>
            )
          }
          return <p key={i} className="mb-1.5">{line}</p>
        })}
      </div>
    </motion.div>
  )
}

export function GroqDashboard({ result, filename, analyzedAt, jobDescription, onReset }: GroqDashboardProps) {
  const sections = parseSummarySections(result.summary)

  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    } catch { return d }
  }

  const handleDownload = () => {
    const reportText = [
      `Resume Analysis Report`,
      `=====================`,
      `File: ${filename}`,
      `Date: ${formatDate(analyzedAt)}`,
      `ATS Score: ${result.score}/100`,
      jobDescription ? `Job Description: Yes (${jobDescription.slice(0, 100)}...)` : 'Job Description: Not provided',
      ``,
      `Missing Keywords:`,
      result.missingKeywords.length > 0
        ? result.missingKeywords.map(k => `  - ${k}`).join('\n')
        : '  None identified',
      ``,
      `Detailed Analysis:`,
      `------------------`,
      result.summary,
    ].join('\n')

    const blob = new Blob([reportText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${filename.replace(/\.[^/.]+$/, '')}_Analysis.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header with Score */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#161b22] to-[#1e1330] px-8 py-8">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 55% 90% at 85% 50%, rgba(168,85,247,0.12), transparent)' }}
        />
        <div className="relative flex flex-col sm:flex-row items-center gap-8">
          {/* Gauge */}
          <div className="relative shrink-0 w-44 h-44">
            <ScoreGauge score={result.score} />
          </div>

          {/* Meta */}
          <div className="flex-1 min-w-0 text-center sm:text-left">
            <Badge className="mb-2 bg-purple-500/10 text-purple-300 border-0 text-xs inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Groq AI Analysis
            </Badge>
            <h2 className="text-xl font-bold text-white mb-1">{filename}</h2>
            <p className="text-sm text-slate-400 mb-3">{formatDate(analyzedAt)}</p>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border"
              style={{
                color: result.score >= 80 ? '#22c55e' : result.score >= 60 ? '#f59e0b' : result.score >= 40 ? '#f97316' : '#ef4444',
                borderColor: `${result.score >= 80 ? '#22c55e' : result.score >= 60 ? '#f59e0b' : result.score >= 40 ? '#f97316' : '#ef4444'}44`,
                backgroundColor: `${result.score >= 80 ? '#22c55e' : result.score >= 60 ? '#f59e0b' : result.score >= 40 ? '#f97316' : '#ef4444'}12`,
              }}
            >
              <span className="inline-block w-2 h-2 rounded-full"
                style={{
                  backgroundColor: result.score >= 80 ? '#22c55e' : result.score >= 60 ? '#f59e0b' : result.score >= 40 ? '#f97316' : '#ef4444',
                }}
              />
              {result.score >= 80 ? 'Excellent Match' : result.score >= 60 ? 'Good Match' : result.score >= 40 ? 'Fair' : 'Needs Work'}
            </div>

            <div className="mt-3 h-1.5 rounded-full bg-white/6 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${result.score}%` }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
                style={{
                  background: `linear-gradient(90deg, ${result.score >= 80 ? '#22c55e99' : result.score >= 60 ? '#f59e0b99' : result.score >= 40 ? '#f9731699' : '#ef444499'}, ${result.score >= 80 ? '#22c55e' : result.score >= 60 ? '#f59e0b' : result.score >= 40 ? '#f97316' : '#ef4444'})`,
                }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {result.score >= 80
                ? 'Your resume is well-optimized for this role.'
                : result.score >= 60
                  ? 'Solid foundation — the fixes below will make it competitive.'
                  : result.score >= 40
                    ? 'Some key areas need attention. Focus on the high-priority fixes.'
                    : 'Several critical gaps to address before applying.'}
            </p>
          </div>
        </div>
      </div>

      {/* Missing Keywords */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-xl border border-white/10 bg-[#1c2330] p-5"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-200 mb-4">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0 bg-red-500/10 text-red-400">
            ⚠️
          </div>
          Missing Keywords
          {result.missingKeywords.length > 0 && (
            <span className="text-xs font-normal text-slate-400 ml-1">
              ({result.missingKeywords.length})
            </span>
          )}
        </div>

        {result.missingKeywords.length === 0 ? (
          <div className="flex items-center gap-2 text-green-400 text-sm font-medium">
            <CheckCircle2 className="h-4 w-4" />
            No missing keywords — great alignment!
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {result.missingKeywords.map((kw, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs bg-red-500/8 text-red-400 border border-red-500/25"
              >
                <span className="text-[0.6rem] opacity-70">✕</span>
                {kw}
              </motion.span>
            ))}
          </div>
        )}
      </motion.div>

      {/* Detailed Analysis Sections */}
      {sections.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider px-1">Detailed Analysis</h3>
          <div className="grid gap-3">
            {sections.map((section, i) => (
              <SummarySection key={i} section={section} index={i} />
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-[#1c2330] p-5">
          <p className="text-sm text-slate-300/80 whitespace-pre-line leading-relaxed">{result.summary}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-2">
        <Button onClick={onReset} variant="outline" className="gap-2 text-sm">
          <ArrowLeft className="h-4 w-4" />
          Analyze Another Resume
        </Button>
        <Button onClick={handleDownload} className="gap-2 text-sm bg-gradient-to-br from-violet-700 to-purple-500 hover:brightness-110 text-white">
          <Download className="h-4 w-4" />
          Download Report
        </Button>
      </div>

      <p className="text-[10px] text-center text-slate-500">
        Powered by Groq (llama-3.3-70b-versatile) &mdash; Resume compared
        {jobDescription ? ' against the provided job description' : ' against general best practices'}
      </p>
    </motion.div>
  )
}
