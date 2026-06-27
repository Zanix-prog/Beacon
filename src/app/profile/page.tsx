"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { motion, useInView } from "framer-motion"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  MapPin,
  Share2,
  Trophy,
  Target,
  BookOpen,
  Award,
  ChevronRight,
  Loader2,
  Sparkles,
  TrendingUp,
  Check,
  Flame,
  Radar,
  User,
  Eye,
  Settings,
  BarChart3,
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useProgress } from "@/hooks/useProgress"

const easeOut = [0.25, 0.1, 0.25, 1] as [number, number, number, number]

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easeOut },
  },
}

/* ─── Count-up hook ─── */

function useCountUp(end: number, duration = 1500, startOnView = true) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true })
  const [display, setDisplay] = React.useState(0)

  React.useEffect(() => {
    if (!isInView && startOnView) return
    if (end === 0) { setDisplay(0); return }

    let startTime: number | null = null
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const elapsed = timestamp - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(eased * end))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [isInView, end, duration, startOnView])

  return { ref, display }
}

/* ─── Progress bar with animation ─── */

function AnimatedProgress({ value, className = "" }: { value: number; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true })
  const [width, setWidth] = React.useState(0)

  React.useEffect(() => {
    if (isInView) {
      const timer = setTimeout(() => setWidth(value), 200)
      return () => clearTimeout(timer)
    }
  }, [isInView, value])

  return (
    <div ref={ref} className={`h-1.5 rounded-full bg-[#F1F5F9] dark:bg-[#1E2235] overflow-hidden ${className}`}>
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-[#333EA9] to-[#00B4D8]"
        initial={{ width: 0 }}
        animate={{ width: `${width}%` }}
        transition={{ duration: 1.2, ease: easeOut }}
      />
    </div>
  )
}

/* ─── Stats card with tilt ─── */

function TiltCard({
  children,
  className = "",
  as = "div",
}: {
  children: React.ReactNode
  className?: string
  as?: "div" | "a"
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 })

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: y * -6, y: x * 6 })
  }

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 })

  const Tag = as === "a" ? "a" : "div"

  return (
    <Tag
      ref={ref as any}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{
        transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 0.1s ease-out, box-shadow 0.3s ease",
      }}
    >
      {children}
    </Tag>
  )
}

/* ─── Page ─── */

export default function ProfilePage() {
  const router = useRouter()
  const { user, profile, loading: authLoading } = useAuth()
  const { progress, loading: progressLoading } = useProgress()

  if (authLoading || progressLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center gap-3"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          >
            <Loader2 className="h-8 w-8 text-[#333EA9]" />
          </motion.div>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Loading profile...</p>
        </motion.div>
      </div>
    )
  }

  if (!user) return null

  const initials = (profile?.full_name || user.email || "?")
    .split(" ")
    .map((s: string) => s[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?"

  const p = progress || {
    career_score: 0,
    resume_score: 0,
    roadmap_progress: 0,
    skills_identified: 0,
    goals_completed: 0,
    interviews_completed: 0,
    learning_streak: 0,
    interview_readiness: 0,
    roadmap_stages_completed: 0,
  }

  const levels = [
    { name: "Explorer", minScore: 0, color: "#94A3B8" },
    { name: "Builder", minScore: 25, color: "#333EA9" },
    { name: "Achiever", minScore: 50, color: "#00B4D8" },
    { name: "Expert", minScore: 75, color: "#10B981" },
    { name: "Master", minScore: 100, color: "#F59E0B" },
  ]
  const currentLevel = [...levels].reverse().find((l) => p.career_score >= l.minScore) || levels[0]
  const currentLevelIndex = levels.indexOf(currentLevel)
  const nextLevel = levels[currentLevelIndex + 1]
  const progressToNext = nextLevel
    ? ((p.career_score - currentLevel.minScore) / (nextLevel.minScore - currentLevel.minScore)) * 100
    : 100

  const skillList = [
    { label: "Resume Score", value: p.resume_score || 0 },
    { label: "Interview Readiness", value: p.interview_readiness || 0 },
    { label: "Roadmap Progress", value: p.roadmap_progress || 0 },
    { label: "Skills Identified", value: Math.min((p.skills_identified || 0) * 20, 100) },
  ]

  const handleShareLink = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success("Profile link copied!", { description: "Share it with your network." })
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* ─── Profile Header ─── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: easeOut }}
      >
        <TiltCard>
          <Card className="relative overflow-hidden border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E] p-8 text-center">
            {/* Gradient background */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#333EA9]/5 to-transparent pointer-events-none" />
            {/* Decorative circle */}
            <div className="absolute -top-20 -right-20 h-40 w-40 rounded-full bg-[#333EA9]/5 dark:bg-[#22D3EE]/5 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-[#00B4D8]/5 blur-3xl pointer-events-none" />

            <div className="relative">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.1, ease: easeOut }}
              >
                <Avatar className="mx-auto h-24 w-24 ring-4 ring-[#333EA9]/10 ring-offset-4 ring-offset-white dark:ring-offset-[#12141E]">
                  <AvatarFallback className="text-2xl font-bold bg-gradient-to-br from-[#333EA9] to-[#1A237E] text-white">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: easeOut }}
                className="mt-4 text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9]"
              >
                {profile?.full_name || "User"}
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3, ease: easeOut }}
                className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-sm text-[#64748B] dark:text-[#94A3B8]"
              >
                <Badge className="bg-[#333EA9]/10 text-[#333EA9] border-0 font-medium rounded-full flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3" />
                  {currentLevel.name} &middot; Level {currentLevelIndex + 1}
                </Badge>
                <span className="text-[#64748B] dark:text-[#94A3B8]">{user.email}</span>
                {(profile as any)?.location && (
                  <span className="flex items-center gap-1 text-xs">
                    <MapPin className="h-3 w-3" /> {(profile as any).location}
                  </span>
                )}
              </motion.div>

              {/* Level progress */}
              {nextLevel && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.35, ease: easeOut }}
                  className="mt-5 mx-auto max-w-xs"
                >
                  <div className="flex justify-between text-xs text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                    <span>{currentLevel.name}</span>
                    <span>
                      {p.career_score}/{nextLevel.minScore} XP to {nextLevel.name}
                    </span>
                  </div>
                  <AnimatedProgress value={progressToNext} className="h-2" />
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4, ease: easeOut }}
                className="mt-6 flex justify-center gap-3"
              >
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Button
                    variant="shader"
                    className="gap-2 rounded-xl transition-all shadow-sm"
                    onClick={handleShareLink}
                  >
                    <Share2 className="h-4 w-4" /> Share Profile
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Button
                    variant="outline"
                    className="rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[#64748B] gap-2"
                    onClick={() => router.push("/settings")}
                  >
                    <Settings className="h-4 w-4" /> Edit Profile
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          </Card>
        </TiltCard>
      </motion.div>

      {/* ─── Main Grid ─── */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-6 md:grid-cols-2"
      >
        {/* Career Score */}
        <motion.div variants={cardVariants}>
          <TiltCard>
            <Card className="h-full p-6 border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E] transition-all duration-300 hover:shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Career Score
                </h2>
                <TrendingUp className="h-4 w-4 text-[#10B981]" />
              </div>
              <div className="flex items-center justify-center">
                <div className="relative flex h-36 w-36 items-center justify-center">
                  <svg width="150" height="150" className="-rotate-90">
                    <circle
                      cx="75"
                      cy="75"
                      r="60"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="8"
                      className="dark:opacity-20"
                    />
                    <motion.circle
                      cx="75"
                      cy="75"
                      r="60"
                      fill="none"
                      stroke="#333EA9"
                      strokeWidth="8"
                      strokeLinecap="round"
                      initial={{ strokeDashoffset: 2 * Math.PI * 60 }}
                      animate={{
                        strokeDashoffset: 2 * Math.PI * 60 * (1 - p.career_score / 100),
                      }}
                      transition={{ duration: 1.5, ease: easeOut }}
                      strokeDasharray={2 * Math.PI * 60}
                    />
                  </svg>
                  <CareerCount end={p.career_score} />
                </div>
              </div>
              <p className="mt-2 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
                /100 Career Progress
              </p>

              {/* Quick stats row */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                {[
                  { label: "Goals Done", value: p.goals_completed, icon: Target, color: "#10B981" },
                  { label: "Streak", value: `${p.learning_streak || 0}d`, icon: Flame, color: "#22D3EE" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="flex items-center gap-2 rounded-lg bg-[#F8FAFC] dark:bg-[#1A1D2E] p-3"
                  >
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${s.color}15` }}
                    >
                      <s.icon className="h-4 w-4" style={{ color: s.color }} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] number-transition">
                        {s.value}
                      </p>
                      <p className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">{s.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TiltCard>
        </motion.div>

        {/* Skills Overview */}
        <motion.div variants={cardVariants}>
          <TiltCard>
            <Card className="h-full p-6 border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E] transition-all duration-300 hover:shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Skills
                </h2>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#333EA9]/10">
                  <Radar className="h-4 w-4 text-[#333EA9]" />
                </div>
              </div>

              {(p.skills_identified || 0) === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-6 text-center"
                >
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1F5F9] dark:bg-[#1E2235]"
                  >
                    <Radar className="h-6 w-6 text-[#64748B]" />
                  </motion.div>
                  <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                    No skills identified yet.
                  </p>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="mt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl text-xs border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]"
                      onClick={() => router.push("/resume")}
                    >
                      Run Skill Analysis
                    </Button>
                  </motion.div>
                </motion.div>
              ) : (
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge className="bg-[#333EA9]/10 text-[#333EA9] border-0 font-medium rounded-full">
                    {p.skills_identified} skills identified
                  </Badge>
                </div>
              )}

              <div className="space-y-4">
                {skillList.map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-[#64748B] dark:text-[#94A3B8]">{s.label}</span>
                      <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                        {s.value}%
                      </span>
                    </div>
                    <AnimatedProgress value={s.value} className="h-1.5" />
                  </div>
                ))}
              </div>
            </Card>
          </TiltCard>
        </motion.div>

        {/* Roadmap Progress */}
        <motion.div variants={cardVariants}>
          <TiltCard>
            <Card className="h-full p-6 border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E] transition-all duration-300 hover:shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Roadmap Progress
                </h2>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#00B4D8]/10">
                  <MapPin className="h-4 w-4 text-[#00B4D8]" />
                </div>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#1A1D2E] p-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                    Current Progress
                  </span>
                  <Badge className="bg-[#333EA9]/10 text-[#333EA9] border-0 font-medium tabular-nums">
                    {p.roadmap_progress}%
                  </Badge>
                </div>
                <AnimatedProgress value={p.roadmap_progress} className="h-2.5" />

                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#10B981]/10">
                    <BookOpen className="h-4 w-4 text-[#10B981]" />
                  </div>
                  <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                    {(p.roadmap_stages_completed || 0) > 0
                      ? `${p.roadmap_stages_completed} stages completed. Next stage ready.`
                      : "Start a roadmap to begin your journey."}
                  </p>
                </div>
              </div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="mt-4"
              >
                <Button
                  variant="outline"
                  className="w-full gap-2 rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]"
                  onClick={() => router.push("/roadmaps")}
                >
                  View Full Roadmap <ChevronRight className="h-4 w-4" />
                </Button>
              </motion.div>
            </Card>
          </TiltCard>
        </motion.div>

        {/* Achievements */}
        <motion.div variants={cardVariants}>
          <TiltCard>
            <Card className="h-full p-6 border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E] transition-all duration-300 hover:shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Achievements
                </h2>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F59E0B]/10">
                  <Trophy className="h-4 w-4 text-[#F59E0B]" />
                </div>
              </div>

              <div className="space-y-3">
                {(p.goals_completed || 0) > 0 ? (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="group flex items-center gap-3 rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] p-3.5 transition-all hover:bg-[#F8FAFC] dark:hover:bg-[#1A1D2E] hover:border-[#10B981]/30 cursor-pointer"
                    onClick={() => router.push("/goals")}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#10B981]/10 transition-all group-hover:scale-110 group-hover:bg-[#10B981]/20">
                      <Target className="h-5 w-5 text-[#10B981]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        {p.goals_completed} goals completed
                      </p>
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Keep progressing!</p>
                    </div>
                    <motion.div
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F59E0B]/10"
                      whileHover={{ rotate: 15 }}
                    >
                      <Award className="h-4 w-4 text-[#F59E0B]" />
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center py-4 text-center"
                  >
                    <motion.div
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                      className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1F5F9] dark:bg-[#1E2235]"
                    >
                      <Target className="h-6 w-6 text-[#64748B]" />
                    </motion.div>
                    <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                      Complete goals to earn achievements.
                    </p>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-xl text-xs border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]"
                        onClick={() => router.push("/goals")}
                      >
                        Set a Goal
                      </Button>
                    </motion.div>
                  </motion.div>
                )}

                {(p.interviews_completed || 0) > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="group flex items-center gap-3 rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] p-3.5 transition-all hover:bg-[#F8FAFC] dark:hover:bg-[#1A1D2E] hover:border-[#333EA9]/30 cursor-pointer"
                    onClick={() => router.push("/interviews")}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#333EA9]/10 transition-all group-hover:scale-110 group-hover:bg-[#333EA9]/20">
                      <TrendingUp className="h-5 w-5 text-[#333EA9]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        {p.interviews_completed} interviews done
                      </p>
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Interview practice</p>
                    </div>
                    <motion.div
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F59E0B]/10"
                      whileHover={{ rotate: 15 }}
                    >
                      <Award className="h-4 w-4 text-[#F59E0B]" />
                    </motion.div>
                  </motion.div>
                )}
              </div>

              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                <Button
                  variant="ghost"
                  className="mt-3 w-full text-sm text-[#64748B] hover:text-[#333EA9] dark:hover:text-[#22D3EE] transition-colors"
                  onClick={() => router.push("/achievements")}
                >
                  View All Achievements
                </Button>
              </motion.div>
            </Card>
          </TiltCard>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={cardVariants} className="md:col-span-2">
          <TiltCard>
            <Card className="p-6 border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E] transition-all duration-300 hover:shadow-lg">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-4">
                Quick Actions
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  {
                    icon: BarChart3,
                    label: "Skill Analysis",
                    desc: "Analyze your resume",
                    color: "#333EA9",
                    onClick: () => router.push("/resume"),
                  },
                  {
                    icon: MapPin,
                    label: "Roadmaps",
                    desc: "View your paths",
                    color: "#00B4D8",
                    onClick: () => router.push("/roadmaps"),
                  },
                  {
                    icon: Target,
                    label: "Goals",
                    desc: "Track progress",
                    color: "#10B981",
                    onClick: () => router.push("/goals"),
                  },
                  {
                    icon: TrendingUp,
                    label: "Simulator",
                    desc: "Explore careers",
                    color: "#F59E0B",
                    onClick: () => router.push("/simulator"),
                  },
                ].map((action) => (
                  <motion.button
                    key={action.label}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={action.onClick}
                    className="group flex flex-col items-center gap-2 rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] p-4 text-center transition-all hover:shadow-md hover:border-[rgba(15,23,42,0.12)] dark:hover:border-[rgba(255,255,255,0.1)]"
                  >
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg transition-all group-hover:scale-110"
                      style={{ backgroundColor: `${action.color}15` }}
                    >
                      <action.icon className="h-5 w-5" style={{ color: action.color }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        {action.label}
                      </p>
                      <p className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">{action.desc}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </Card>
          </TiltCard>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

/* ─── Count-up number in the circle ─── */

function CareerCount({ end }: { end: number }) {
  const { ref, display } = useCountUp(end)

  return (
    <motion.span
      ref={ref}
      className="absolute text-3xl font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, delay: 0.4 }}
    >
      {display}
    </motion.span>
  )
}
