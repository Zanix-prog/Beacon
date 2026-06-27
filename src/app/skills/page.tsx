"use client"

import { useState, useMemo, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Progress, ProgressIndicator } from "@/components/ui/progress"
import { motion } from "framer-motion"
import { BarChart3, TrendingUp, TrendingDown, Lightbulb, Star, Target, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/useAuth"
import { useProgress } from "@/hooks/useProgress"

const ROLES = [
  { id: "software-engineer", title: "Software Engineer" },
  { id: "data-scientist", title: "Data Scientist" },
  { id: "product-manager", title: "Product Manager" },
  { id: "ui-ux-designer", title: "UI/UX Designer" },
  { id: "devops-engineer", title: "DevOps Engineer" },
  { id: "data-analyst", title: "Data Analyst" },
  { id: "cybersecurity-analyst", title: "Cybersecurity Analyst" },
  { id: "marketing-manager", title: "Marketing Manager" },
]

const ROLE_SKILL_REQUIREMENTS: Record<string, { skill: string; required: number }[]> = {
  "software-engineer": [
    { skill: "JavaScript", required: 85 },
    { skill: "TypeScript", required: 75 },
    { skill: "React", required: 80 },
    { skill: "Node.js", required: 70 },
    { skill: "Git", required: 80 },
    { skill: "Databases", required: 65 },
    { skill: "HTML/CSS", required: 70 },
    { skill: "Docker", required: 50 },
    { skill: "AWS", required: 50 },
    { skill: "Python", required: 55 },
  ],
  "data-scientist": [
    { skill: "Python", required: 90 },
    { skill: "Machine Learning", required: 85 },
    { skill: "Statistics", required: 85 },
    { skill: "SQL", required: 80 },
    { skill: "Deep Learning", required: 70 },
    { skill: "Data Visualization", required: 75 },
    { skill: "R", required: 60 },
    { skill: "NLP", required: 60 },
  ],
  "product-manager": [
    { skill: "Product Strategy", required: 90 },
    { skill: "User Research", required: 80 },
    { skill: "Analytics", required: 75 },
    { skill: "Agile", required: 80 },
    { skill: "Communication", required: 90 },
    { skill: "Leadership", required: 80 },
    { skill: "Jira", required: 65 },
  ],
  "ui-ux-designer": [
    { skill: "Figma", required: 90 },
    { skill: "User Research", required: 80 },
    { skill: "Prototyping", required: 85 },
    { skill: "Visual Design", required: 85 },
    { skill: "Design Systems", required: 75 },
    { skill: "HTML/CSS", required: 65 },
    { skill: "Wireframing", required: 80 },
    { skill: "Responsive Design", required: 70 },
  ],
  "devops-engineer": [
    { skill: "Linux", required: 85 },
    { skill: "Docker", required: 85 },
    { skill: "Kubernetes", required: 80 },
    { skill: "CI/CD", required: 85 },
    { skill: "Cloud", required: 80 },
    { skill: "Terraform", required: 70 },
    { skill: "Networking", required: 75 },
    { skill: "Security", required: 65 },
    { skill: "Git", required: 70 },
  ],
  "data-analyst": [
    { skill: "Excel", required: 85 },
    { skill: "SQL", required: 85 },
    { skill: "Python", required: 70 },
    { skill: "Data Visualization", required: 80 },
    { skill: "Statistics", required: 75 },
    { skill: "Tableau", required: 65 },
    { skill: "Power BI", required: 60 },
  ],
  "cybersecurity-analyst": [
    { skill: "Network Security", required: 85 },
    { skill: "Ethical Hacking", required: 80 },
    { skill: "SIEM", required: 75 },
    { skill: "Risk Assessment", required: 80 },
    { skill: "Linux", required: 70 },
    { skill: "Python", required: 65 },
    { skill: "Security", required: 75 },
  ],
  "marketing-manager": [
    { skill: "Digital Marketing", required: 85 },
    { skill: "Content Strategy", required: 80 },
    { skill: "SEO", required: 75 },
    { skill: "Analytics", required: 80 },
    { skill: "Social Media", required: 75 },
    { skill: "Communication", required: 85 },
    { skill: "CRM", required: 60 },
    { skill: "Sales", required: 55 },
  ],
}

const gapColors = {
  strength: "bg-[#8BC4F8]",
  weak: "bg-[#C0DCFA]",
  gap: "bg-[#DBE8F5]",
}

interface SkillGapItem {
  skill: string
  current: number
  required: number
  gap: number
  category: "strength" | "weakness" | "missing"
}

/** Derive a map of skill → level from profile skills and progress data */
function buildSkillLevels(
  profileSkills: string[] | undefined,
  progress: any,
): Record<string, number> {
  const levels: Record<string, number> = {}

  // First, pull any explicit skill levels from progress data
  if (progress?.skills && typeof progress.skills === "object") {
    for (const [skill, level] of Object.entries(progress.skills)) {
      if (typeof level === "number") levels[skill.toLowerCase()] = level
    }
  }

  // For profile skills (just names), assign a reasonable level if not already set
  if (profileSkills) {
    for (const skill of profileSkills) {
      const key = skill.toLowerCase()
      if (!(key in levels)) {
        // Skills the user has but haven't tracked → default to 55%
        levels[key] = 55
      }
    }
  }

  return levels
}

export default function SkillsPage() {
  const [currentRole, setCurrentRole] = useState("")
  const [targetRole, setTargetRole] = useState("")
  const [profileData, setProfileData] = useState<any>(null)
  const { user } = useAuth()
  const { progress } = useProgress()

  useEffect(() => {
    if (!user) return
    fetch("/api/user/profile")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => setProfileData(data?.profile || null))
      .catch(() => {})
  }, [user])

  const skillLevels = useMemo(
    () => buildSkillLevels(profileData?.skills, progress),
    [profileData, progress],
  )

  const analysis = useMemo(() => {
    if (!targetRole) return null
    const requirements = ROLE_SKILL_REQUIREMENTS[targetRole]
    if (!requirements) return null

    // Use current-role skill requirements as baseline if selected
    const currentRoleReqs = currentRole ? ROLE_SKILL_REQUIREMENTS[currentRole] : null
    const currentRoleMap: Record<string, number> = {}
    if (currentRoleReqs) {
      for (const r of currentRoleReqs) {
        currentRoleMap[r.skill.toLowerCase()] = r.required
      }
    }

    const items: SkillGapItem[] = requirements.map((req) => {
      // Priority: current-role requirements > profile/progress data > 0
      const current =
        currentRoleMap[req.skill.toLowerCase()] ??
        skillLevels[req.skill.toLowerCase()] ??
        0
      const gap = current - req.required
      let category: "strength" | "weakness" | "missing"
      if (current === 0) category = "missing"
      else if (gap >= 0) category = "strength"
      else category = "weakness"
      return { skill: req.skill, current, required: req.required, gap, category }
    })

    const strengths = items.filter((i) => i.category === "strength")
    const weaknesses = items.filter((i) => i.category === "weakness")
    const missing = items.filter((i) => i.category === "missing")

    const totalRequired = items.reduce((s, i) => s + i.required, 0)
    const totalCurrent = items.reduce((s, i) => s + Math.min(i.current, i.required), 0)
    const score = totalRequired > 0 ? Math.round((totalCurrent / totalRequired) * 100) : 0

    return { items, strengths, weaknesses, missing, score }
  }, [targetRole, currentRole, skillLevels])

  const roleOptions = ROLES.filter((r) => r.id !== currentRole)

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
          Skill Gap Analysis
        </h1>
        <p className="mt-1 text-muted-foreground">
          Compare your current skills against any career path to identify gaps
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col gap-4 sm:flex-row"
      >
        <div className="flex-1 space-y-1.5">
          <label className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">Current Role (optional)</label>
          <Select value={currentRole} onValueChange={(val) => val && setCurrentRole(val)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select your current role..." />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end pb-1">
          <ArrowRight className="hidden size-5 text-muted-foreground sm:block" />
        </div>
        <div className="flex-1 space-y-1.5">
          <label className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">Target Role</label>
          <Select value={targetRole} onValueChange={(val) => val && setTargetRole(val)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a target role..." />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {!analysis ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] py-20"
        >
          <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-[#333EA9]/10">
            <BarChart3 className="size-8 text-[#333EA9]" />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
            {targetRole ? "Analyzing..." : "Select a target role"}
          </h3>
          <p className="max-w-sm text-center text-sm text-muted-foreground">
            {targetRole
              ? "Loading skill requirements..."
              : "Choose a target role above to see how your current skills compare and what you need to learn."}
          </p>
          <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
            <span>Identify strengths</span>
            <span className="text-[#8BC4F8]">&bull;</span>
            <span>Find gaps</span>
            <span className="text-[#DBE8F5]">&bull;</span>
            <span>Get action plan</span>
          </div>
        </motion.div>
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="overflow-hidden border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-8">
                  <div className="relative flex size-28 shrink-0 items-center justify-center">
                    <svg className="size-28 -rotate-90" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="8" className="text-[#E2E8F0] dark:text-[#1E2235]" />
                      <circle
                        cx="60" cy="60" r="54" fill="none"
                        stroke="url(#scoreGradient)" strokeWidth="8"
                        strokeDasharray={`${(analysis.score / 100) * 339.3} 339.3`}
                        strokeLinecap="round"
                      />
                      <defs>
                        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#8BC4F8" />
                          <stop offset="100%" stopColor="#C0DCFA" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-3xl font-extrabold text-[#0F172A] dark:text-[#F1F5F9]">{analysis.score}%</span>
                      <span className="text-[10px] text-muted-foreground">Match Score</span>
                    </div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      {ROLES.find((r) => r.id === targetRole)?.title} Readiness
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {analysis.score >= 80
                        ? "You're well prepared! Focus on polishing your existing skills."
                        : analysis.score >= 50
                        ? "Good foundation. Targeted skill-building will get you ready."
                        : "Significant gaps identified. Follow the action plan below."}
                    </p>
                    <div className="grid grid-cols-3 gap-4 pt-2">
                      <div className="rounded-lg bg-[#8BC4F8]/10 p-2.5 text-center">
                        <div className="text-lg font-bold text-[#6BB0F5]">{analysis.strengths.length}</div>
                        <div className="text-[10px] text-muted-foreground">Strengths</div>
                      </div>
                      <div className="rounded-lg bg-[#C0DCFA]/10 p-2.5 text-center">
                        <div className="text-lg font-bold text-[#A3C4F8]">{analysis.weaknesses.length}</div>
                        <div className="text-[10px] text-muted-foreground">To Improve</div>
                      </div>
                      <div className="rounded-lg bg-[#DBE8F5]/15 p-2.5 text-center">
                        <div className="text-lg font-bold text-[#B0C4D8]">{analysis.missing.length}</div>
                        <div className="text-[10px] text-muted-foreground">Missing</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Current Role Skills — always shown when a current role is selected */}
          {currentRole && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Star className="size-4 text-[#8BC4F8]" />
                    {ROLES.find((r) => r.id === currentRole)?.title} Skills
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {ROLE_SKILL_REQUIREMENTS[currentRole]?.map((r) => {
                      const level = skillLevels[r.skill.toLowerCase()] ?? r.required
                      return (
                        <SkillBar
                          key={r.skill}
                          item={{
                            skill: r.skill,
                            current: level,
                            required: r.required,
                            gap: level - r.required,
                            category: level >= r.required ? "strength" : "weakness",
                          }}
                        />
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className={analysis.strengths.length === 0 ? "opacity-40" : ""}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Star className="size-4 text-[#8BC4F8]" />
                    Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analysis.strengths.length > 0 ? (
                    analysis.strengths.map((item) => (
                      <SkillBar key={item.skill} item={item} />
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground">No overlapping strengths yet</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className={analysis.weaknesses.length === 0 ? "opacity-40" : ""}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <TrendingUp className="size-4 text-[#C0DCFA]" />
                    Needs Improvement
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analysis.weaknesses.length > 0 ? (
                    analysis.weaknesses.map((item) => (
                      <SkillBar key={item.skill} item={item} />
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground">No overlapping gaps</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className={analysis.missing.length === 0 ? "opacity-40" : ""}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <TrendingDown className="size-4 text-[#DBE8F5]" />
                    Missing Skills
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {analysis.missing.length > 0 ? (
                    analysis.missing.map((item) => (
                      <SkillBar key={item.skill} item={item} />
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground">No missing skills — well covered!</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Lightbulb className="size-4 text-[#8BC4F8]" />
                  Action Plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysis.items
                    .filter((i) => i.category !== "strength")
                    .sort((a, b) => a.gap - b.gap)
                    .map((item, i) => (
                      <div
                        key={item.skill}
                        className="flex items-center gap-3 rounded-lg border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] p-3"
                      >
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#333EA9]/10 text-xs font-bold text-[#333EA9]">
                          {i + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9] text-sm">{item.skill}</span>
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[10px]",
                                item.category === "missing"
                                  ? "border-[#DBE8F5] text-[#B0C4D8]"
                                  : "border-[#C0DCFA] text-[#A3C4F8]"
                              )}
                            >
                              {item.category === "missing" ? "Start learning" : `Need +${Math.abs(item.gap)}%`}
                            </Badge>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                            <span>Current: {item.current}%</span>
                            <ArrowRight className="size-3" />
                            <span>Target: {item.required}%</span>
                          </div>
                        </div>
                        <Button size="sm" variant="outline" className="gap-1 shrink-0" onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(item.skill)}+tutorial+learn+free+2026`, '_blank')}>
                          <Target className="size-3.5" />
                          Learn
                        </Button>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}
    </div>
  )
}

function SkillBar({ item }: { item: SkillGapItem }) {
  const [barReady, setBarReady] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setBarReady(true), 100)
    return () => clearTimeout(timer)
  }, [])

  const barColor =
    item.category === "strength"
      ? "bg-gradient-to-r from-[#8BC4F8] to-[#6BB0F5]"
      : item.category === "weakness"
      ? "bg-gradient-to-r from-[#C0DCFA] to-[#A3C4F8]"
      : "bg-gradient-to-r from-[#DBE8F5] to-[#C5D8EA]"

  const reqColor =
    item.category === "strength"
      ? "bg-[#8BC4F8]/30 dark:bg-[#8BC4F8]/25"
      : item.category === "weakness"
      ? "bg-[#C0DCFA]/30 dark:bg-[#C0DCFA]/25"
      : "bg-[#DBE8F5]/40 dark:bg-[#DBE8F5]/35"

  const gapBorder = item.category === "weakness" ? "border-[#C0DCFA]" : "border-[#DBE8F5]"

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">{item.skill}</span>
        <span className="text-muted-foreground font-medium">
          {item.current}% / {item.required}%
        </span>
      </div>
      <div className="relative h-6 w-full overflow-hidden rounded-full bg-[#E8EDF5] dark:bg-[#252A40]">
        <motion.div
          className={`absolute inset-y-0 left-0 rounded-full ${reqColor}`}
          initial={{ width: 0 }}
          animate={{ width: barReady ? `${item.required}%` : "0%" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1], delay: 0.05 }}
        />
        {item.gap < 0 && (
          <motion.div
            className="absolute inset-y-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            style={{
              left: `${item.current}%`,
              width: `${Math.min(Math.abs(item.gap), 100 - item.current)}%`,
            }}
          >
            <div className={`ml-0.5 h-full w-full rounded-r-full border-l-2 border-dashed ${gapBorder}`} />
          </motion.div>
        )}
        <motion.div
          className={`absolute inset-y-0 left-0 rounded-full ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: barReady ? `${Math.min(item.current, 100)}%` : "0%" }}
          transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1], delay: 0.15 }}
          style={{
            boxShadow: item.current > 0 ? "0 1px 4px rgba(0,0,0,0.1)" : "none",
          }}
        />
      </div>
    </div>
  )
}
