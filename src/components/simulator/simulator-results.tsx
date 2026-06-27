"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useSimulatorStore } from "@/stores"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ShareCard } from "./share-card"
import {
  Clock, DollarSign, TrendingUp, Shield, Users, Zap, CheckCircle2, AlertCircle, Share2, RotateCcw, Award, Sparkles
} from "lucide-react"
import { useState } from "react"

const demandColors: Record<string, string> = {
  very_high: "bg-[#10B981] text-white",
  high: "bg-[#333EA9] text-white",
  medium: "bg-[#F59E0B] text-white",
  low: "bg-[#EF4444] text-white",
}

const difficultyLabels: Record<string, string> = {
  beginner: "Beginner Friendly",
  intermediate: "Intermediate",
  advanced: "Advanced",
}

const demandLabels: Record<string, string> = {
  very_high: "Very High Demand",
  high: "High Demand",
  medium: "Medium Demand",
  low: "Low Demand",
}

const easeOut = [0.25, 0.1, 0.25, 1] as [number, number, number, number]

function FitScoreRing({ score }: { score: number }) {
  const r = 36
  const circumference = 2 * Math.PI * r
  const offset = circumference * (1 - score / 100)
  const color = score >= 70 ? "#10B981" : score >= 40 ? "#F59E0B" : "#EF4444"

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: easeOut }}
      className="relative flex h-20 w-20 shrink-0 items-center justify-center"
    >
      <svg width="80" height="80" className="-rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="currentColor" strokeWidth="6"
          className="text-[#E2E8F0] dark:text-[#1E2235]" />
        <motion.circle
          cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, delay: 0.3, ease: easeOut }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="text-lg font-bold number-transition"
          style={{ color }}
        >
          {score}%
        </motion.span>
        <span className="text-[8px] text-[#64748B] dark:text-[#94A3B8]">Fit</span>
      </div>
    </motion.div>
  )
}

export function SimulatorResults() {
  const { results, isGenerating, setResults, setGenerating } = useSimulatorStore()
  const [shareTarget, setShareTarget] = useState<string | null>(null)

  if (isGenerating) {
    return (
      <div className="space-y-4">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] shadow-sm overflow-hidden">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#333EA9] to-[#00B4D8] opacity-50" />
              <CardContent className="p-5">
                <Skeleton className="mb-3 h-4 w-3/4 rounded-lg" />
                <Skeleton className="mb-2 h-3 w-full rounded-lg" />
                <Skeleton className="mb-4 h-3 w-1/2 rounded-lg" />
                <div className="mb-4 flex justify-center">
                  <Skeleton className="h-20 w-20 rounded-full" />
                </div>
                <div className="mb-4 grid grid-cols-2 gap-2">
                  <Skeleton className="h-12 rounded-xl" />
                  <Skeleton className="h-12 rounded-xl" />
                  <Skeleton className="h-12 rounded-xl" />
                  <Skeleton className="h-12 rounded-xl" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-9 flex-1 rounded-xl" />
                  <Skeleton className="h-9 w-9 rounded-xl" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!results?.paths) return null

  const { paths } = results
  const sortedPaths = [...paths].sort((a: any, b: any) => b.fit_score - a.fit_score)
  const bestSalaryPath = sortedPaths.reduce((a: any, b: any) => (a.salary_max > b.salary_max ? a : b))
  const highestGrowthPath = sortedPaths.reduce((a: any, b: any) => (a.growth_potential > b.growth_potential ? a : b))

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">Your Career Matches</h2>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Ranked by fit score based on your skills and interests</p>
        </div>
        <div className="flex gap-2">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[#64748B]"
              onClick={() => { setResults(null); setGenerating(false) }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Start Over
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[#64748B]"
              onClick={() => navigator.clipboard.writeText(window.location.origin + "/simulator")}
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Results grid */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence>
          {paths.map((path: any, idx: number) => (
            <motion.div
              key={path.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: easeOut }}
            >
              <Card className="group relative overflow-hidden border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-[#12141E]">
                {/* Top gradient bar */}
                <div
                  className={`h-1.5 w-full ${
                    path.fit_score >= 70
                      ? "bg-gradient-to-r from-[#10B981] to-[#059669]"
                      : path.fit_score >= 40
                      ? "bg-gradient-to-r from-[#F59E0B] to-[#D97706]"
                      : "bg-gradient-to-r from-[#EF4444] to-[#DC2626]"
                  }`}
                />

                <CardContent className="p-5">
                  {/* Title row */}
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-[#0F172A] dark:text-[#F1F5F9]">
                          {path.title}
                        </h3>
                        {idx === 0 && (
                          <motion.div
                            initial={{ rotate: -20, scale: 0 }}
                            animate={{ rotate: 0, scale: 1 }}
                            transition={{ type: "spring", stiffness: 300, damping: 12 }}
                          >
                            <Award className="h-4 w-4 text-[#F59E0B]" />
                          </motion.div>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">{path.category}</p>
                      <p className="mt-1.5 text-sm text-[#64748B] dark:text-[#94A3B8] line-clamp-2 leading-relaxed">
                        {path.description || "Explore this career path with personalized insights."}
                      </p>
                    </div>
                  </div>

                  {/* Fit score ring */}
                  <div className="mb-4 flex items-center justify-center">
                    <FitScoreRing score={path.fit_score} />
                  </div>

                  {/* Badges */}
                  <div className="mb-4 flex gap-2 flex-wrap justify-center">
                    <Badge
                      className={`text-[10px] border-0 px-2.5 py-1 font-medium ${
                        demandColors[path.demand_level] || "bg-[#333EA9]/10 text-[#333EA9]"
                      }`}
                    >
                      <Users className="mr-1 h-3 w-3" />
                      {demandLabels[path.demand_level] || path.demand_level}
                    </Badge>
                    <Badge
                      className={`text-[10px] border-0 px-2.5 py-1 font-medium ${
                        path.difficulty === 'advanced'
                          ? 'bg-[#EF4444]/10 text-[#EF4444]'
                          : path.difficulty === 'intermediate'
                          ? 'bg-[#F59E0B]/10 text-[#F59E0B]'
                          : 'bg-[#10B981]/10 text-[#10B981]'
                      }`}
                    >
                      {difficultyLabels[path.difficulty] || path.difficulty}
                    </Badge>
                  </div>

                  {/* Stats grid */}
                  <div className="mb-4 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-[#F1F5F9]/80 p-2.5 dark:bg-[#1E2235]/80">
                      <div className="flex items-center gap-1 text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                        <DollarSign className="h-3 w-3" /> Salary
                      </div>
                      <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        ${(path.salary_min / 1000).toFixed(0)}k - ${(path.salary_max / 1000).toFixed(0)}k
                        {path === bestSalaryPath && <span className="ml-1 text-[#333EA9] text-[10px]">(Best)</span>}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F1F5F9]/80 p-2.5 dark:bg-[#1E2235]/80">
                      <div className="flex items-center gap-1 text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                        <TrendingUp className="h-3 w-3" /> Growth
                      </div>
                      <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        {path.growth_potential}%
                        {path === highestGrowthPath && <span className="ml-1 text-[#F59E0B] text-[10px]">(Highest)</span>}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F1F5F9]/80 p-2.5 dark:bg-[#1E2235]/80">
                      <div className="flex items-center gap-1 text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                        <Clock className="h-3 w-3" /> Timeline
                      </div>
                      <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        {path.timeline_months || 6} months
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F1F5F9]/80 p-2.5 dark:bg-[#1E2235]/80">
                      <div className="flex items-center gap-1 text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                        <Shield className="h-3 w-3" /> Risk
                      </div>
                      <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        {path.risk_score}%
                      </div>
                    </div>
                  </div>

                  {/* Matched skills */}
                  {path.matched_skills && path.matched_skills.length > 0 && (
                    <div className="mb-3">
                      <div className="mb-1.5 flex items-center gap-1 text-[10px] font-medium text-[#10B981]">
                        <CheckCircle2 className="h-3 w-3" /> Your Matched Skills
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {path.matched_skills.map((s: string) => (
                          <Badge key={s} className="bg-[#10B981]/10 text-[#10B981] text-[10px] border-0 font-medium">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Missing skills */}
                  {path.missing_skills && path.missing_skills.length > 0 && (
                    <div className="mb-4">
                      <div className="mb-1.5 flex items-center gap-1 text-[10px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                        <AlertCircle className="h-3 w-3" /> Skills to Learn
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {path.missing_skills.map((s: string) => (
                          <Badge
                            key={s}
                            variant="outline"
                            className="text-[10px] border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] text-[#64748B] dark:text-[#94A3B8] font-medium"
                          >
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
                      <Button
                        size="sm"
                        variant="shader" className="w-full gap-1.5 rounded-xl shadow-sm"
                        onClick={async () => {
                          const res = await fetch('/api/roadmaps', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              title: path.title + ' Path',
                              career_path: path.title,
                              stages: (path.skills_needed || path.missing_skills || []).map((s: string, i: number) => ({
                                title: s + ' Fundamentals',
                                description: 'Learn ' + s + ' from basics to job-ready level',
                                estimated_hours: path.difficulty === 'advanced' ? 30 : path.difficulty === 'intermediate' ? 20 : 15,
                              })),
                              estimated_months: path.estimated_months || 6,
                            }),
                          })
                          const data = await res.json()
                          if (data.id) window.location.href = '/roadmaps/' + data.id
                        }}
                      >
                        <Zap className="h-3.5 w-3.5" />
                        Start Roadmap
                      </Button>
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]"
                        onClick={() => setShareTarget(path.id)}
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </Button>
                    </motion.div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Share card modal */}
      {shareTarget && (
        <ShareCard path={paths.find((p: any) => p.id === shareTarget)} onClose={() => setShareTarget(null)} />
      )}
    </div>
  )
}
