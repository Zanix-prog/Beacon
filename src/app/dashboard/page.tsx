'use client'

import { useEffect, useState, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { GlassCard } from "@/components/ui/glass-card"
import { useAuth } from "@/hooks/useAuth"
import { useProgress } from "@/hooks/useProgress"
import {
  Compass, Sparkles, Target, TrendingUp, Map, Trophy, Zap, ChevronRight,
  Loader2, ArrowRight, Brain, LineChart, CheckCircle2, Clock, BookOpen, Flame, Award
} from "lucide-react"

const defaultProgress = {
  roadmap_progress: 0, roadmap_stages_completed: 0,
  goals_created: 0, goals_completed: 0,
  simulator_explorations: 0,
  learning_streak: 0, career_score: 0,
}

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number]

const quickActions = [
  { icon: Sparkles, label: 'Career Simulator', desc: 'Find careers that fit you', color: 'from-[#333EA9] to-[#4A56C9]', path: '/simulator', highlight: true },
  { icon: Map, label: 'My Roadmaps', desc: 'View your learning plans', color: 'from-[#10B981] to-[#059669]', path: '/roadmaps' },
  { icon: Target, label: 'Goals', desc: 'Track your milestones', color: 'from-[#F59E0B] to-[#D97706]', path: '/goals' },
  { icon: Brain, label: 'Skills', desc: 'Discover your strengths', color: 'from-[#00B4D8] to-[#0096B4]', path: '/skills' },
  { icon: LineChart, label: 'Resume', desc: 'Optimize your profile', color: 'from-[#8B5CF6] to-[#7C3AED]', path: '/resume' },
  { icon: Compass, label: 'Interviews', desc: 'Practice & prepare', color: 'from-[#EC4899] to-[#DB2777]', path: '/interviews' },
]

/* ─── Count-up hook ─── */
function useCountUp(target: number, duration: number, startOnMount = true) {
  const [count, setCount] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    if (!startOnMount || started.current) return
    started.current = true
    let startTime: number | null = null
    const step = (now: number) => {
      if (!startTime) startTime = now
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration, startOnMount])

  return count
}

export default function DashboardPage() {
  const router = useRouter()
  const { user, profile, loading: authLoading } = useAuth()
  const { progress, loading: progressLoading } = useProgress()
  const [roadmaps, setRoadmaps] = useState<any[]>([])
  const [taskComplete, setTaskComplete] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login')
  }, [user, authLoading, router])

  useEffect(() => {
    fetch('/api/roadmaps').then(r => r.json()).then(setRoadmaps).catch(() => {})
  }, [])

  const careerScore = useCountUp((progress?.career_score || 0), 900)

  if (authLoading || progressLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#333EA9]" />
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  const p = { ...defaultProgress, ...(progress || {}) }
  const name = profile?.full_name?.split(' ')[0] || user.user_metadata?.full_name?.split(' ')[0] || 'there'

  const activeRoadmap = roadmaps.find((r: any) => r.status === 'active')
  const completedRoadmaps = roadmaps.filter((r: any) => r.status === 'completed').length
  const totalRoadmaps = roadmaps.length
  const hasStarted = totalRoadmaps > 0 || p.goals_created > 0 || p.simulator_explorations > 0

  const handleCompleteTask = useCallback(() => {
    setTaskComplete(true)
    setTimeout(() => setTaskComplete(false), 2000)
  }, [])

  return (
    <motion.div
      ref={sectionRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease }}
      className="mx-auto max-w-5xl"
    >
      {/* ===== HEADER ===== */}
      <div className="mb-8 flex items-start justify-between">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Hey {name}
          </h1>
          <p className="mt-1 text-[#64748B] dark:text-[#94A3B8]">
            {hasStarted ? "Here is your career progress at a glance." : "Ready to start building your future?"}
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="text-right shrink-0"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">Career Score</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tabular-nums tracking-tight text-[#333EA9] dark:text-[#333EA9]">
              {careerScore}
            </span>
            <span className="text-xs font-medium text-[#34D399]">+12</span>
          </div>
        </motion.div>
      </div>

      {/* ===== QUICK START BANNER (shown when nothing started) ===== */}
      {!hasStarted && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-8"
        >
          <Card className="relative overflow-hidden border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-gradient-to-br from-[#333EA9] to-[#1A237E] p-7 sm:p-9">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_30%,rgba(255,255,255,0.12),transparent_60%)]" />
            <div className="absolute top-0 left-1/2 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            <div className="relative z-10">
              <Badge className="mb-3 bg-white/15 text-white border-0 backdrop-blur-sm font-medium rounded-full text-xs tracking-wide">
                <Sparkles className="mr-1 h-3 w-3" /> Start Here
              </Badge>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Welcome to Beacon</h2>
              <p className="mt-2 max-w-lg text-sm sm:text-base text-white/70 leading-relaxed">
                Discover careers that match you, build a step-by-step plan, and track your growth — all for free.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  size="lg"
                  className="gap-2 rounded-xl bg-white text-[#333EA9] hover:bg-white/90 font-semibold px-6 shadow-lg hover:shadow-xl transition-all text-sm"
                  onClick={() => router.push('/simulator')}
                >
                  Take the Quiz <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2 rounded-xl border-white/20 text-white hover:bg-white/10 font-medium px-6 transition-all text-sm"
                  onClick={() => router.push('/skills')}
                >
                  Add Your Skills
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* ===== TODAY'S FOCUS — the most important box on the page ===== */}
      {hasStarted && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mb-6"
        >
          <GlassCard variant="card">
            <Card className="relative overflow-hidden border-0 bg-transparent p-6">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#333EA9]/30 to-transparent" />
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22D3EE] opacity-40" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22D3EE]" />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">Today&apos;s Focus</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                    Complete SQL Module 2
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                    ~20 min &middot; +3 Career Score
                  </p>
                </div>
                <AnimatePresence mode="wait">
                  {taskComplete ? (
                    <motion.div
                      key="check"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-[#34D399]/20"
                    >
                      <svg viewBox="0 0 24 24" className="h-6 w-6 text-[#34D399]" fill="none" stroke="currentColor" strokeWidth="3">
                        <motion.path
                          d="M5 13l4 4L19 7"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.4, ease: ease }}
                        />
                      </svg>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="arrow"
                      exit={{ scale: 0, opacity: 0 }}
                    >
                      <Button
                        size="lg"
                        className="rounded-xl bg-[#333EA9] px-6 py-5 text-sm font-semibold text-white shadow-lg shadow-[#333EA9]/25 transition-all hover:bg-[#4450C4]"
                        onClick={handleCompleteTask}
                      >
                        Start Now <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {/* Subtle background accent */}
              <div className="pointer-events-none absolute -top-20 -right-20 h-40 w-40 rounded-full bg-[#333EA9]/5 blur-3xl" />
            </Card>
          </GlassCard>
        </motion.div>
      )}

      {/* ===== STAT ROW ===== */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="mb-8"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: BookOpen, label: 'Roadmap Progress', value: totalRoadmaps > 0 ? `${activeRoadmap ? activeRoadmap.progress : 0}%` : '—', sub: totalRoadmaps > 0 ? `${completedRoadmaps}/${totalRoadmaps}` : 'Not started', color: 'text-[#333EA9]' },
            { icon: Flame, label: 'Learning Streak', value: `${p.learning_streak || 0}`, sub: p.learning_streak ? `${p.learning_streak} day${p.learning_streak !== 1 ? 's' : ''}` : 'Start your streak', color: 'text-[#22D3EE]' },
            { icon: Target, label: 'Goals Complete', value: p.goals_created > 0 ? `${p.goals_completed}/${p.goals_created}` : '—', sub: p.goals_created > 0 ? `${Math.round(p.goals_completed / p.goals_created * 100)}% rate` : 'Not started', color: 'text-[#34D399]' },
            { icon: Zap, label: 'Simulator Runs', value: p.simulator_explorations > 0 ? `${p.simulator_explorations}` : '—', sub: p.simulator_explorations === 1 ? '1 career explored' : p.simulator_explorations > 1 ? `${p.simulator_explorations} careers` : 'Not started', color: 'text-[#FBBF24]' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 + i * 0.05 }}
            >
              <GlassCard variant="stat">
                <Card className="p-4 transition-all duration-200 hover:shadow-md border-0 bg-transparent">
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">{s.label}</p>
                      <div className="flex items-baseline gap-1">
                        <p className={`text-2xl font-bold tracking-tight tabular-nums ${s.color}`}>{s.value}</p>
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{s.sub}</p>
                    </div>
                  </div>
                </Card>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ===== MAIN GRID ===== */}
      <div className="grid gap-6 lg:grid-cols-3">

        {/* LEFT COLUMN — Roadmap + Actions */}
        <div className="lg:col-span-2 space-y-6">

          {/* Active Roadmap or CTA */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <GlassCard variant="card"><Card className="overflow-hidden border-0 bg-transparent">
              <div className="flex items-center justify-between p-5 pb-3">
                <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {activeRoadmap ? 'Active Roadmap' : 'Your Roadmaps'}
                </h2>
                {totalRoadmaps > 0 && (
                  <Badge className="bg-[#333EA9]/10 text-[#333EA9] border-0 font-medium rounded-full text-xs">
                    {totalRoadmaps} total
                  </Badge>
                )}
              </div>

              <div className="px-5 pb-5">
                {activeRoadmap ? (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-[#0F172A] dark:text-[#F8FAFC] truncate">{activeRoadmap.title}</p>
                        {activeRoadmap.career_path && (
                          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{activeRoadmap.career_path.title}</p>
                        )}
                      </div>
                      <span className="text-sm font-semibold text-[#333EA9] tabular-nums whitespace-nowrap ml-3">{activeRoadmap.progress}%</span>
                    </div>
                    <Progress value={activeRoadmap.progress} className="h-1.5 rounded-full bg-[#F1F5F9] dark:bg-[#1E293B]" />
                    <div className="mt-2 flex items-center gap-3 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      <span>{activeRoadmap.stages?.filter((s: any) => s.is_completed).length || 0}/{activeRoadmap.stages?.length || 0} stages</span>
                    </div>
                    <Button
                      size="sm"
                      variant="shader" className="mt-4 w-full gap-1.5 rounded-xl transition-all text-sm"
                      onClick={() => router.push(`/roadmaps/${activeRoadmap.id}`)}
                    >
                      Continue <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : totalRoadmaps > 0 ? (
                  <div className="space-y-2">
                    {roadmaps.slice(0, 3).map((r: any) => (
                      <div key={r.id} className="flex items-center justify-between rounded-xl bg-[#F8FAFC] dark:bg-[rgba(255,255,255,0.02)] px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${r.status === 'completed' ? 'bg-[#34D399]/10' : 'bg-[#333EA9]/10'}`}>
                            {r.status === 'completed' ? (
                              <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                            ) : (
                              <Map className="h-4 w-4 text-[#333EA9]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">{r.title}</p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{r.status === 'completed' ? 'Completed' : `${r.progress}%`}</p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[#333EA9] hover:bg-[#333EA9]/10 shrink-0"
                          onClick={() => router.push(`/roadmaps/${r.id}`)}
                        >
                          View
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      className="w-full rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[#64748B] dark:text-[#94A3B8] text-sm"
                      onClick={() => router.push('/roadmaps')}
                    >
                      All Roadmaps <ChevronRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 py-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#333EA9]/10">
                      <Map className="h-6 w-6 text-[#333EA9]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">No roadmaps yet</p>
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">Try the simulator to get started</p>
                    </div>
                  </div>
                )}
              </div>
            </Card></GlassCard>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
          >
            <GlassCard variant="card"><Card className="p-5 border-0 bg-transparent">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-4">Quick Actions</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {quickActions.map((item) => (
                  <motion.button
                    key={item.label}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push(item.path)}
                    className={
                      item.highlight
                        ? "relative overflow-hidden rounded-xl bg-gradient-to-br from-[#333EA9] to-[#4A56C9] p-4 text-left transition-all duration-200 hover:shadow-md"
                        : "flex items-center gap-3 rounded-xl border border-[rgba(255,255,255,0.15)] dark:border-[rgba(255,255,255,0.06)] p-4 text-left transition-all duration-200 hover:shadow-md bg-white/40 dark:bg-[rgba(255,255,255,0.02)]"
                    }
                  >
                    {item.highlight ? (
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                          <item.icon className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-white">{item.label}</p>
                          <p className="text-xs text-white/65">{item.desc}</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${item.color}`}>
                          <item.icon className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-[#0F172A] dark:text-[#F8FAFC]">{item.label}</p>
                          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{item.desc}</p>
                        </div>
                      </>
                    )}
                  </motion.button>
                ))}
              </div>
              </Card></GlassCard>
            </motion.div>
          </div>

          {/* ===== RIGHT SIDEBAR ===== */}
        <div className="space-y-6">
          {/* Today */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            <GlassCard variant="card"><Card className="p-5 border-0 bg-transparent">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">Today</h2>
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-[#333EA9]/5 dark:bg-[#333EA9]/10 p-3.5">
                  <Target className="h-6 w-6 text-[#333EA9] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {p.goals_created > 0 ? `${p.goals_completed}/${p.goals_created} goals` : 'No goals yet'}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {p.goals_created > 0 ? 'Keep going!' : 'Set your first goal'}
                    </p>
                  </div>
                </div>
                <Button
                  variant="shader" className="w-full gap-1.5 rounded-xl transition-all text-sm"
                  onClick={() => router.push('/goals')}
                >
                  {p.goals_created > 0 ? 'View Goals' : 'Set a Goal'} <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
              </Card></GlassCard>
            </motion.div>

            {/* Quick Summary */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.45 }}
          >
            <GlassCard variant="card"><Card className="p-5 border-0 bg-transparent">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">Summary</h2>
              <div className="mt-4 space-y-2.5">
                {[
                  { label: 'Roadmaps', value: `${totalRoadmaps} (${completedRoadmaps} done)` },
                  { label: 'Goals', value: `${p.goals_created} (${p.goals_completed} done)` },
                  { label: 'Simulator', value: `${p.simulator_explorations} runs` },
                  { label: 'Streak', value: `${p.learning_streak || 0} days` },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="text-sm text-[#64748B] dark:text-[#94A3B8]">{item.label}</span>
                    <span className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">{item.value}</span>
                  </div>
                ))}
              </div>
            </Card></GlassCard>
          </motion.div>

          {/* Banner CTA (shown when user has started but hasn't used simulator) */}
          {hasStarted && p.simulator_explorations === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
            >
              <Card className="relative overflow-hidden border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-gradient-to-br from-[#333EA9] to-[#1A237E] p-5">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
                <div className="relative z-10">
                  <Sparkles className="h-5 w-5 text-white/80 mb-2" />
                  <p className="text-sm font-semibold text-white">Try the Simulator</p>
                  <p className="text-xs text-white/65 mt-1">Find careers that match you</p>
                  <Button
                    size="sm"
                    className="mt-3 w-full gap-1.5 rounded-xl bg-white text-[#333EA9] hover:bg-white/90 text-xs font-semibold"
                    onClick={() => router.push('/simulator')}
                  >
                    Explore Now <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
