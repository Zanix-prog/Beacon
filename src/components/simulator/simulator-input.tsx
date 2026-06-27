"use client"

import { useState, useCallback, useMemo, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Sparkles, X, Search, Zap, GraduationCap, Grid3X3, Lightbulb, ChevronDown } from "lucide-react"
import { SKILLS_LIST, EDUCATION_LEVELS, INTERESTS } from "@/lib/constants"
import { useSimulatorStore } from "@/stores"
import { useProgress } from "@/hooks/useProgress"

const SKILL_GROUPS: Record<string, string[]> = {
  "Development": ["JavaScript", "TypeScript", "Python", "React", "Node.js", "HTML/CSS", "Git", "Swift", "Kotlin", "React Native", "C#", "C++", "Unity", "Unreal Engine", "Game Design", "Game Development", "Mobile UI", "C", "Embedded Systems"],
  "Data & AI": ["SQL", "Excel", "Machine Learning", "Data Analysis", "Statistics", "Deep Learning", "NLP", "Data Visualization", "Tableau", "Power BI", "Looker", "Prompt Engineering", "Data Science"],
  "Cloud & Infra": ["Docker", "AWS", "GCP", "Azure", "Linux", "CI/CD", "Kubernetes", "Terraform", "Networking", "Monitoring", "Microservices", "System Design", "Databases", "Performance Tuning", "Backup", "Windows Server", "Scripting"],
  "Security": ["Security", "Incident Response", "Penetration Testing", "Firewalls", "VPN", "SIEM", "Risk Assessment"],
  "Design": ["Figma", "Photoshop", "Illustrator", "After Effects", "Photography", "Video Editing", "AutoCAD", "SketchUp", "3D Modeling", "Animation", "Prototyping", "Wireframing", "Design Systems", "Responsive Design", "Typography", "Color Theory", "Space Planning"],
  "Marketing": ["Digital Marketing", "SEO", "Content Strategy", "Social Media", "Email Marketing", "Copywriting", "Branding", "A/B Testing", "Market Research", "Advertising", "Public Relations", "Growth Hacking"],
  "Business": ["Product Strategy", "User Research", "Agile", "Scrum", "Jira", "Confluence", "Accounting", "QuickBooks", "Financial Modeling", "Sales", "Negotiation", "CRM", "Analytics", "E-commerce", "Inventory Management", "Supply Chain", "Valuation", "Financial Planning", "Investments", "Strategy"],
  "Soft Skills": ["Communication", "Leadership", "Public Speaking", "Writing", "Presentation", "Interviewing", "Facilitation", "Conflict Resolution", "Adaptability", "Time Management", "Self-discipline", "Digital Literacy"],
  "Education & Healthcare": ["Teaching", "Lesson Planning", "Curriculum Design", "Instructional Design", "Patient Care", "EMR", "Pharmacology", "Clinical Skills", "Public Health", "Environmental Science", "Research"],
  "Legal & Finance": ["Legal Research", "Legal Writing", "Tax Preparation", "Auditing", "Accounting"],
  "Trades & Hands-on": ["Carpentry", "Welding", "HVAC", "Electrical Systems", "Plumbing", "Mechanics", "Electronics"],
  "Operations": ["Customer Service", "Hospitality", "Event Planning", "Project Planning", "Risk Management", "Logistics", "Recruiting", "HR Management", "Employee Relations", "Customer Success"],
}

const SKILL_TO_INTERESTS: Record<string, string[]> = {
  "JavaScript": ["Coding", "Web Development", "App Development", "Technology"],
  "TypeScript": ["Coding", "Web Development", "Technology"],
  "Python": ["Coding", "AI/ML", "Data Analysis", "Data Science", "Problem Solving", "Technology", "Cybersecurity"],
  "React": ["Web Development", "Coding", "App Development"],
  "Node.js": ["Web Development", "Coding", "App Development"],
  "HTML/CSS": ["Web Development", "Coding"],
  "Git": ["Coding", "Technology", "Open Source"],
  "Swift": ["App Development", "Coding", "Mobile Development"],
  "Kotlin": ["App Development", "Coding", "Mobile Development"],
  "React Native": ["App Development", "Coding", "Mobile Development"],
  "C#": ["Game Development", "Coding"],
  "C++": ["Game Development", "Coding", "Embedded Systems"],
  "SQL": ["Data Analysis", "Data Science", "Analysis", "Problem Solving", "Database Management"],
  "Excel": ["Data Analysis", "Analysis", "Finance", "Business", "Numbers"],
  "Machine Learning": ["AI/ML", "Data Science", "Machine Learning Research", "Technology"],
  "Data Analysis": ["Data Analysis", "Data Science", "Analysis", "Numbers", "Research"],
  "Statistics": ["Data Science", "Data Analysis", "Analysis", "Numbers", "Mathematics"],
  "Deep Learning": ["AI/ML", "Machine Learning Research"],
  "NLP": ["AI/ML", "Machine Learning Research"],
  "Data Visualization": ["Data Analysis", "Data Science", "Analysis"],
  "Tableau": ["Data Analysis", "Analysis"],
  "Power BI": ["Data Analysis", "Analysis"],
  "Docker": ["DevOps", "Cloud Computing", "Technology"],
  "AWS": ["Cloud Computing", "DevOps", "Technology"],
  "GCP": ["Cloud Computing", "DevOps", "Technology"],
  "Azure": ["Cloud Computing", "DevOps", "Technology"],
  "Linux": ["DevOps", "Cloud Computing", "Cybersecurity", "Technology", "System Administration"],
  "CI/CD": ["DevOps", "Technology"],
  "Kubernetes": ["DevOps", "Cloud Computing"],
  "Terraform": ["DevOps", "Cloud Computing"],
  "Figma": ["UI Design", "UX Design", "Designing", "Graphic Design", "Brand Design"],
  "Photoshop": ["Graphic Design", "Designing", "Photography", "Brand Design"],
  "Illustrator": ["Graphic Design", "Designing", "Brand Design"],
  "After Effects": ["Motion Graphics", "Video Editing", "Animation"],
  "Photography": ["Photography", "Creative Work", "Content Creation"],
  "Video Editing": ["Video Editing", "Content Creation", "Storytelling"],
  "Security": ["Cybersecurity", "Network Engineering", "Technology"],
  "Digital Marketing": ["Digital Marketing", "Marketing", "Growth Hacking"],
  "SEO": ["SEO", "Digital Marketing", "Marketing", "Content Marketing"],
  "Content Strategy": ["Content Marketing", "Marketing", "Writing", "Content Strategy"],
  "Social Media": ["Social Media Marketing", "Digital Marketing", "Social Media", "Marketing"],
  "Communication": ["Communication", "Leadership", "Sales", "Teaching", "Public Speaking"],
  "Leadership": ["Leadership", "Team Management", "Business"],
  "Agile": ["Product Management", "Project Management"],
  "Sales": ["Sales", "Business Development", "Entrepreneurship"],
  "Teaching": ["Teaching", "Training & Development", "Mentoring", "Coaching"],
  "Writing": ["Writing", "Content Writing", "Copywriting", "Technical Writing"],
  "Research": ["Research", "Science", "Data Analysis"],
  "Customer Service": ["Customer Service", "Customer Success", "Hospitality"],
  "Accounting": ["Accounting", "Finance", "Numbers"],
  "Financial Modeling": ["Finance", "Investing", "Business"],
}

function suggestInterests(skills: string[]): string[] {
  if (skills.length === 0) return []
  const scored = new Map<string, number>()
  for (const skill of skills) {
    const hints = SKILL_TO_INTERESTS[skill] || []
    for (const interest of hints) {
      scored.set(interest, (scored.get(interest) || 0) + 1)
    }
  }
  return [...scored.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([interest]) => interest)
}

export function SimulatorInput() {
  const {
    education, skills, interests,
    setEducation, setSkills, setInterests,
    setGenerating, setResults,
  } = useSimulatorStore()
  const { updateProgress } = useProgress()

  const [skillInput, setSkillInput] = useState("")
  const [interestInput, setInterestInput] = useState("")
  const [showInterestGrid, setShowInterestGrid] = useState(false)
  const [showSkillGrid, setShowSkillGrid] = useState(false)
  const [simError, setSimError] = useState("")
  const skillAreaRef = useRef<HTMLDivElement>(null)
  const interestAreaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (skillAreaRef.current && !skillAreaRef.current.contains(e.target as Node)) {
        setShowSkillGrid(false)
        setSkillInput("")
      }
      if (interestAreaRef.current && !interestAreaRef.current.contains(e.target as Node)) {
        setShowInterestGrid(false)
        setInterestInput("")
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const filteredSkills = SKILLS_LIST.filter(
    (s) => !skills.includes(s) && s.toLowerCase().includes(skillInput.toLowerCase())
  )

  const interestGroups = INTERESTS.reduce((acc: Record<string, typeof INTERESTS>, item) => {
    if (!acc[item.category]) acc[item.category] = []
    acc[item.category].push(item)
    return acc
  }, {})

  const filteredInterestSearch = interestInput
    ? INTERESTS.filter(i => !interests.includes(i.label) && i.label.toLowerCase().includes(interestInput.toLowerCase()))
    : []

  const suggestedInterests = useMemo(() => suggestInterests(skills), [skills])

  const handleSimulate = useCallback(async () => {
    setGenerating(true)
    setResults(null)

    try {
      const res = await fetch('/api/simulator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skills, interests, education }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }))
        throw new Error(err.error || `Server error (${res.status})`)
      }
      const data = await res.json()

      setResults({ paths: data.paths, created_at: new Date().toISOString() })
      if (updateProgress) updateProgress({ simulator_explorations: data.total || 1 })
    } catch (e: any) {
      console.error('[Simulator] Error:', e.message)
      setSimError(e.message)
    } finally {
      setGenerating(false)
    }
  }, [education, skills, interests, setGenerating, setResults, updateProgress, setSimError])

  return (
    <Card className="border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E] shadow-sm transition-shadow duration-300 hover:shadow-md">
      <CardHeader className="border-b border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)]">
        <CardTitle className="flex items-center gap-2 text-base text-[#0F172A] dark:text-[#F1F5F9]">
          <Search className="h-4 w-4 text-[#333EA9]" />
          Your Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 pt-5">
        {/* Education */}
        <div className="space-y-2">
          <Label className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
            <GraduationCap className="h-3.5 w-3.5 text-[#64748B] dark:text-[#94A3B8]" />
            Education Level
          </Label>
          <div className="relative">
            <select
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              className="flex h-11 w-full appearance-none rounded-xl border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#F8FAFC] px-3 py-2 pr-10 text-sm text-[#0F172A] transition-all focus:border-[#333EA9] focus:outline-none focus:ring-2 focus:ring-[#333EA9]/10 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#0B0D14] dark:text-[#F1F5F9]"
            >
              <option value="">Select education level</option>
              {EDUCATION_LEVELS.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-[#94A3B8]" />
          </div>
        </div>

        {/* Skills */}
        <div ref={skillAreaRef} className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              Skills
              {skills.length > 0 && (
                <span className="ml-1 text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">({skills.length} selected)</span>
              )}
            </Label>
            <button
              type="button"
              onClick={() => setShowSkillGrid(!showSkillGrid)}
              className={`inline-flex items-center gap-1 text-xs font-medium transition-colors ${
                showSkillGrid ? 'text-[#333EA9]' : 'text-[#64748B] hover:text-[#333EA9] dark:hover:text-[#4A56C9]'
              }`}
            >
              <Grid3X3 className="h-3 w-3" />
              {showSkillGrid ? 'Close' : 'Browse'}
            </button>
          </div>

          {/* Selected skills */}
          <div className="flex min-h-[42px] flex-wrap gap-1.5 rounded-xl border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#F8FAFC] p-2 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#0B0D14]">
            {skills.length === 0 && (
              <span className="flex items-center px-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                <Search className="mr-1.5 h-3 w-3" />
                Type or browse to add skills...
              </span>
            )}
            <AnimatePresence>
              {skills.map((skill) => (
                <motion.div
                  key={skill}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  <Badge
                    className="gap-1 bg-[#333EA9]/10 text-[#333EA9] hover:bg-[#333EA9]/20 border-0 cursor-pointer transition-all"
                    onClick={() => setSkills(skills.filter((s) => s !== skill))}
                  >
                    {skill} <X className="h-3 w-3" />
                  </Badge>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Skill search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B] dark:text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search skills..."
              value={skillInput}
              onFocus={() => setShowSkillGrid(false)}
              onChange={(e) => setSkillInput(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#F8FAFC] pl-9 pr-3 text-sm text-[#0F172A] transition-all placeholder:text-[#64748B] focus:border-[#333EA9] focus:outline-none focus:ring-2 focus:ring-[#333EA9]/10 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#0B0D14] dark:text-[#F1F5F9] dark:placeholder:text-[#94A3B8]"
            />
          </div>

          {/* Skill suggestions dropdown */}
          {skillInput && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-h-40 overflow-y-auto rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white p-1 shadow-lg dark:bg-[#12141E]"
            >
              {filteredSkills.slice(0, 20).length === 0 ? (
                <p className="p-2 text-sm text-[#64748B] dark:text-[#94A3B8]">No skills found</p>
              ) : (
                filteredSkills.slice(0, 20).map((skill) => (
                  <div
                    key={skill}
                    className="cursor-pointer rounded-lg px-3 py-2 text-sm text-[#0F172A] transition-colors hover:bg-[#F1F5F9] dark:text-[#F1F5F9] dark:hover:bg-[#1E2235]"
                    onMouseDown={() => {
                      if (!skills.includes(skill)) setSkills([...skills, skill])
                      setSkillInput("")
                    }}
                  >
                    {skill}
                  </div>
                ))
              )}
            </motion.div>
          )}

          {/* Skill browse grid */}
          {showSkillGrid && !skillInput && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-h-72 overflow-y-auto rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white p-4 shadow-lg space-y-4 dark:bg-[#12141E]"
            >
              {Object.entries(SKILL_GROUPS).map(([group, groupSkills]) => {
                const available = groupSkills.filter(s => !skills.includes(s))
                if (available.length === 0) return null
                return (
                  <div key={group}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                      {group}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {available.map((skill) => (
                        <button
                          key={skill}
                          type="button"
                          className="inline-flex items-center rounded-lg bg-[#F1F5F9] px-2.5 py-1.5 text-xs font-medium text-[#64748B] transition-all hover:bg-[#333EA9]/10 hover:text-[#333EA9] dark:bg-[#1E2235] dark:text-[#94A3B8] dark:hover:bg-[#333EA9]/20 dark:hover:text-[#4A56C9]"
                          onClick={() => setSkills([...skills, skill])}
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </motion.div>
          )}
        </div>

        {/* Interests */}
        <div ref={interestAreaRef} className="space-y-2">
          <Label className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
            Interests
            {interests.length > 0 && (
              <span className="text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">({interests.length} selected)</span>
            )}
          </Label>

          {/* Selected interests */}
          <div className="flex min-h-[42px] flex-wrap gap-1.5 rounded-xl border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#F8FAFC] p-2 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#0B0D14]">
            {interests.length === 0 && (
              <span className="flex items-center px-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                <Search className="mr-1.5 h-3 w-3" />
                Browse or search to add interests...
              </span>
            )}
            <AnimatePresence>
              {interests.map((interest) => (
                <motion.div
                  key={interest}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  <Badge
                    className="gap-1 bg-[#10B981]/10 text-[#10B981] hover:bg-[#10B981]/20 border-0 cursor-pointer transition-all"
                    onClick={() => setInterests(interests.filter((i) => i !== interest))}
                  >
                    {interest} <X className="h-3 w-3" />
                  </Badge>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Interest search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B] dark:text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search interests..."
              value={interestInput}
              onFocus={() => setShowInterestGrid(true)}
              onChange={(e) => setInterestInput(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#F8FAFC] pl-9 pr-3 text-sm text-[#0F172A] transition-all placeholder:text-[#64748B] focus:border-[#333EA9] focus:outline-none focus:ring-2 focus:ring-[#333EA9]/10 dark:border-[rgba(255,255,255,0.08)] dark:bg-[#0B0D14] dark:text-[#F1F5F9] dark:placeholder:text-[#94A3B8]"
            />
          </div>

          {/* Interest suggestions dropdown */}
          {interestInput && filteredInterestSearch.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-h-40 overflow-y-auto rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white p-1 shadow-lg dark:bg-[#12141E]"
            >
              {filteredInterestSearch.slice(0, 20).map((item) => (
                <div
                  key={item.label}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#0F172A] transition-colors hover:bg-[#F1F5F9] dark:text-[#F1F5F9] dark:hover:bg-[#1E2235]"
                  onMouseDown={() => {
                    if (!interests.includes(item.label)) setInterests([...interests, item.label])
                    setInterestInput("")
                  }}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                  <span className="ml-auto text-[10px] text-[#64748B] dark:text-[#94A3B8]">{item.category}</span>
                </div>
              ))}
            </motion.div>
          )}

          {/* Interest browse grid */}
          {showInterestGrid && !interestInput && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-h-60 overflow-y-auto rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white p-4 shadow-lg space-y-4 dark:bg-[#12141E]"
            >
              {Object.entries(interestGroups).map(([category, items]) => (
                <div key={category}>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    {category}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((item) => {
                      const selected = interests.includes(item.label)
                      return (
                        <button
                          key={item.label}
                          type="button"
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                            selected
                              ? 'bg-[#333EA9] text-white shadow-sm'
                              : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#333EA9]/10 hover:text-[#333EA9] dark:bg-[#1E2235] dark:text-[#94A3B8] dark:hover:bg-[#333EA9]/20 dark:hover:text-[#4A56C9]'
                          }`}
                          onClick={() => {
                            if (selected) {
                              setInterests(interests.filter((i) => i !== item.label))
                            } else {
                              setInterests([...interests, item.label])
                            }
                          }}
                        >
                          <span>{item.icon}</span>
                          <span>{item.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {/* Suggested interests */}
          {suggestedInterests.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-[#10B981]/15 bg-[#10B981]/5 p-3.5"
            >
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#10B981]">
                <Lightbulb className="h-3 w-3" />
                Suggested based on your skills
              </div>
              <div className="flex flex-wrap gap-1.5">
                {suggestedInterests.filter(i => !interests.includes(i)).slice(0, 8).map((interest) => {
                  const icon = INTERESTS.find(item => item.label === interest)?.icon || "•"
                  return (
                    <button
                      key={interest}
                      type="button"
                      className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[#10B981] shadow-sm transition-all hover:bg-[#10B981] hover:text-white dark:bg-[#1E2235] dark:hover:bg-[#10B981]"
                      onClick={() => {
                        if (!interests.includes(interest)) setInterests([...interests, interest])
                      }}
                    >
                      <span>{icon}</span>
                      {interest}
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}
        </div>

        {/* Submit Button */}
        {simError && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg bg-[#EF4444]/10 px-3 py-2 text-xs text-[#EF4444]"
          >
            {simError}
          </motion.div>
        )}
        <motion.div
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <Button
            size="lg"
            variant="shader" className="w-full gap-2 rounded-xl transition-all shadow-sm hover:shadow-md hover:shadow-[#333EA9]/20"
            onClick={handleSimulate}
            disabled={!education || skills.length === 0 || interests.length === 0}
          >
            <Zap className="h-4 w-4" />
            Simulate My Future
          </Button>
        </motion.div>
      </CardContent>
    </Card>
  )
}
