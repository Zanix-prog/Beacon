'use client'

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Trophy, Award, Star, Target, BookOpen, Lock, Share2,
  Loader2, Sparkles, Map, FileText, Mic, Compass,
  CheckCircle2, Flame, Route, Users, Zap,
} from "lucide-react"
import { useProgress } from "@/hooks/useProgress"

const levels = [
  { name: "Explorer", minScore: 0, icon: Compass, desc: "Beginning your career journey" },
  { name: "Builder", minScore: 25, icon: BookOpen, desc: "Building foundational skills" },
  { name: "Achiever", minScore: 50, icon: Target, desc: "Making consistent progress" },
  { name: "Expert", minScore: 75, icon: Award, desc: "Deep knowledge & experience" },
  { name: "Master", minScore: 100, icon: Trophy, desc: "Career mastery achieved" },
]

const badgeList = [
  { id: "first-roadmap", name: "First Roadmap", desc: "Created your first career roadmap", icon: Map, color: "#333EA9", unlocked: (p: any) => p.roadmap_progress > 0 },
  { id: "resume-complete", name: "Resume Complete", desc: "Uploaded your resume for analysis", icon: FileText, color: "#10B981", unlocked: (p: any) => p.resume_uploaded },
  { id: "interview-ready", name: "Interview Ready", desc: "Completed your first mock interview", icon: Mic, color: "#8B5CF6", unlocked: (p: any) => p.interviews_completed > 0 },
  { id: "career-explorer", name: "Career Explorer", desc: "Used the Future Simulator", icon: Compass, color: "#F59E0B", unlocked: (p: any) => p.simulator_explorations > 0 },
  { id: "skill-builder", name: "Skill Builder", desc: "Identified 5+ skill gaps", icon: Zap, color: "#EF4444", unlocked: (p: any) => (p.skills_identified || 0) >= 5 },
  { id: "goal-achiever", name: "Goal Achiever", desc: "Completed your first goal", icon: Target, color: "#10B981", unlocked: (p: any) => p.goals_completed > 0 },
  { id: "streak-7", name: "7-Day Streak", desc: "Used Beacon for 7 days in a row", icon: Flame, color: "#F97316", unlocked: (p: any) => (p.learning_streak || 0) >= 7 },
  { id: "roadmap-master", name: "Roadmap Master", desc: "Completed a full career roadmap", icon: Route, color: "#333EA9", unlocked: (p: any) => (p.roadmap_progress || 0) >= 100 },
  { id: "networker", name: "Networker", desc: "Saved 5+ opportunities", icon: Users, color: "#8B5CF6", unlocked: (p: any) => (p.opportunities_saved || 0) >= 5 },
  { id: "sim-master", name: "Sim Master", desc: "Ran 10+ career simulations", icon: Sparkles, color: "#99B4E4", unlocked: (p: any) => (p.simulator_explorations || 0) >= 10 },
]

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export default function AchievementsPage() {
  const { progress, loading } = useProgress()
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  if (loading || !mounted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto size-8 animate-spin text-[#333EA9]" />
          <p className="mt-3 text-sm text-[#64748B]">Loading achievements...</p>
        </div>
      </div>
    )
  }

  const p = progress || {
    career_score: 0, goals_completed: 0, interviews_completed: 0,
    resume_uploaded: false, simulator_explorations: 0,
    roadmap_progress: 0, skills_identified: 0, opportunities_saved: 0,
    learning_streak: 0,
  }

  const userLevel = levels.findLast(l => p.career_score >= l.minScore) || levels[0]
  const levelIndex = levels.indexOf(userLevel)
  const nextLevel = levels[levelIndex + 1]
  const levelProgress = nextLevel
    ? Math.round(((p.career_score - levels[levelIndex].minScore) / (nextLevel.minScore - levels[levelIndex].minScore)) * 100)
    : 100

  const badges = badgeList.map(b => ({ ...b, unlocked: b.unlocked(p) }))
  const unlockedCount = badges.filter(b => b.unlocked).length

  return (
    <motion.div initial="hidden" animate="show" variants={container} className="space-y-8">
      <motion.div variants={item} className="rounded-2xl bg-gradient-to-br from-[#333EA9] to-[#99B4E4] px-8 py-12 text-white">
        <Badge className="mb-4 bg-white/15 text-white border-0 hover:bg-white/20">
          <Trophy className="mr-1 size-3" /> Achievements
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight">Your Progress</h1>
        <p className="mt-2 text-white/80 max-w-lg">Track your milestones, earn badges, and level up your career journey.</p>
      </motion.div>

      <motion.div variants={item}>
        <Card className="overflow-hidden border-0 shadow-lg">
          <div className="bg-gradient-to-r from-[#333EA9] to-[#99B4E4] px-8 py-8 text-white">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
                className="flex size-24 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm"
              >
                <userLevel.icon className="size-12" />
              </motion.div>
              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-2xl font-bold">{userLevel.name}</h2>
                <p className="text-white/80">{userLevel.desc}</p>
                <p className="text-sm text-white/60 mt-0.5">Level {levelIndex + 1} · {p.career_score} XP</p>
                <div className="mt-3 flex items-center gap-3">
                  <Progress value={levelProgress} className="h-2 bg-white/20 [&>div]:bg-white" />
                  <span className="text-sm text-white/80 whitespace-nowrap">{nextLevel ? `${p.career_score} / ${nextLevel.minScore} XP` : "Max Level"}</span>
                </div>
                <p className="mt-1 text-xs text-white/60">{nextLevel ? `Next level: ${nextLevel.name}` : "Maximum level reached!"}</p>
              </div>
              <div className="flex items-center gap-6 text-center">
                <div>
                  <p className="text-2xl font-bold">{badges.length}</p>
                  <p className="text-xs text-white/80">Total</p>
                </div>
                <div className="h-10 w-px bg-white/20" />
                <div>
                  <p className="text-2xl font-bold">{unlockedCount}</p>
                  <p className="text-xs text-white/80">Unlocked</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-2">
          <Award className="size-5 text-[#333EA9]" /> Badges
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {badges.map((badge, i) => (
            <motion.div key={badge.id} variants={item}>
              <Card className={`border ${badge.unlocked ? "border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]" : "border-dashed border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)]"} p-5 transition-all ${badge.unlocked ? "hover:shadow-lg" : "opacity-50"}`}>
                <div className="flex items-start gap-4">
                  <div
                    className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${badge.unlocked ? "" : "bg-[#F1F5F9] dark:bg-[#1E2235]"}`}
                    style={badge.unlocked ? { backgroundColor: badge.color + "15" } : {}}
                  >
                    <badge.icon className="size-6" style={badge.unlocked ? { color: badge.color } : { color: "#94A3B8" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">{badge.name}</h3>
                    <p className="text-xs text-[#64748B]">{badge.desc}</p>
                    <div className="mt-2">
                      {badge.unlocked ? (
                        <Badge className="bg-[#10B981]/10 text-[#10B981] border-0 text-xs gap-1">
                          <CheckCircle2 className="size-3" /> Unlocked
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[#94A3B8] border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] text-xs gap-1">
                          <Lock className="size-3" /> Locked
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div variants={item}>
        <Card className="border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:text-left text-center">
            <div className="rounded-xl bg-gradient-to-br from-[#333EA9]/10 to-[#99B4E4]/10 p-4">
              <Share2 className="size-6 text-[#333EA9]" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Share Your Progress</h3>
              <p className="text-sm text-[#64748B]">Show off your achievements on social media</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(`I earned ${unlockedCount}/${badges.length} badges on Beacon!`)
                }}
                className="gap-1.5"
              >
                <Share2 className="size-3.5" /> Share Badges
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(`I reached Level ${levelIndex + 1} (${userLevel.name}) on Beacon!`)
                }}
                className="gap-1.5"
              >
                <Award className="size-3.5" /> Share Level
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  )
}
