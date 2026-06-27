'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AcademicStream, GoalIntent, EducationStage, EducationState } from '@/lib/recommendation'
import { ALL_INTEREST_LABELS, INTEREST_CATEGORIES } from '@/lib/recommendation'
import { Search, GraduationCap, Target, Sparkles, ChevronDown, X, BookOpen } from 'lucide-react'

const STAGES: { value: EducationStage; label: string; years: number }[] = [
  { value: 'school', label: 'School (Class 9-12)', years: 4 },
  { value: 'diploma', label: 'Diploma', years: 3 },
  { value: 'ug', label: 'Undergraduate (B.Tech / B.Sc / B.Com / BA)', years: 4 },
  { value: 'pg', label: 'Postgraduate (M.Tech / MBA / M.Sc)', years: 2 },
  { value: 'phd', label: 'PhD / Research', years: 5 },
]

interface CareerInputProps {
  onRecommend: (input: {
    stream: AcademicStream | null
    interests: string[]
    skills: string[]
    goal: GoalIntent | null
    confused: boolean
    education?: EducationState | null
  }) => void
  loading?: boolean
}

const STREAMS: { value: AcademicStream; label: string }[] = [
  { value: 'science_pcm', label: 'Science (PCM)' },
  { value: 'science_pcb', label: 'Science (PCB)' },
  { value: 'science_pcmb', label: 'Science (PCMB)' },
  { value: 'commerce', label: 'Commerce' },
  { value: 'arts_humanities', label: 'Arts / Humanities' },
  { value: 'not_decided', label: 'Not decided yet' },
]

const GOALS: { value: GoalIntent; label: string }[] = [
  { value: 'high_salary', label: 'High salary' },
  { value: 'government_job', label: 'Government job' },
  { value: 'coding_career', label: 'Coding career' },
  { value: 'creative_career', label: 'Creative career' },
  { value: 'help_people', label: 'Help people' },
  { value: 'job_security', label: 'Job security' },
  { value: 'start_business', label: 'Start a business' },
  { value: 'not_sure', label: 'Not sure yet' },
]

export function CareerInput({ onRecommend, loading }: CareerInputProps) {
  const [stream, setStream] = useState<AcademicStream | null>(null)
  const [interests, setInterests] = useState<string[]>([])
  const [skills, setSkills] = useState<string[]>([])
  const [goal, setGoal] = useState<GoalIntent | null>(null)
  const [confused, setConfused] = useState(false)
  const [interestSearch, setInterestSearch] = useState('')
  const [skillInput, setSkillInput] = useState('')
  const [showAllInterests, setShowAllInterests] = useState(false)

  // Education state
  const [eduStage, setEduStage] = useState<EducationStage | null>(null)
  const [eduYear, setEduYear] = useState<number>(1)

  const selectedStage = STAGES.find(s => s.value === eduStage)

  const filteredInterests = interestSearch
    ? ALL_INTEREST_LABELS.filter(i =>
        i.toLowerCase().includes(interestSearch.toLowerCase()) && !interests.includes(i)
      ).slice(0, 15)
    : []

  const canSubmit = stream !== null || interests.length > 0 || skills.length > 0 || confused

  const handleSubmit = () => {
    const education: EducationState | null = eduStage
      ? { stage: eduStage, year: eduYear, stream: stream || 'not_decided', goal, experienceLevel: 'none' }
      : null
    onRecommend({ stream, interests, skills, goal, confused, education })
  }

  const toggleInterest = (label: string) => {
    setInterests(prev =>
      prev.includes(label) ? prev.filter(i => i !== label) : [...prev, label]
    )
  }

  return (
    <div className="space-y-6">
      {/* Confused mode toggle */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between rounded-xl border border-[#F59E0B]/20 bg-[#F59E0B]/5 p-4"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F59E0B]/10">
            <span className="text-sm font-bold text-[#F59E0B]">?</span>
          </div>
          <div>
            <p className="text-sm font-medium text-[#92400E] dark:text-[#FBBF24]">Not sure where to start?</p>
            <p className="text-xs text-[#92400E]/70 dark:text-[#FBBF24]/70">Answer 3 quick questions instead</p>
          </div>
        </div>
        <button
          onClick={() => setConfused(!confused)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            confused
              ? 'bg-[#F59E0B] text-white shadow-sm'
              : 'bg-white text-[#92400E] hover:bg-[#F59E0B]/10 dark:bg-[#1E2235] dark:text-[#FBBF24]'
          }`}
        >
          {confused ? 'Selected' : 'Try it'}
        </button>
      </motion.div>

      {!confused && (
        <>
          {/* Academic Stream */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              <GraduationCap className="h-4 w-4 text-[#333EA9]" />
              Academic Stream
            </label>
            <div className="grid grid-cols-2 gap-2">
              {STREAMS.map(s => (
                <button
                  key={s.value}
                  onClick={() => setStream(s.value)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition-all ${
                    stream === s.value
                      ? 'bg-[#333EA9] text-white shadow-sm'
                      : 'border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.08)] bg-[#F8FAFC] dark:bg-[#0B0D14] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#333EA9]/30'
                  }`}
                >
                  <span className="text-xs">{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Education Stage */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              <BookOpen className="h-4 w-4 text-[#333EA9]" />
              Your Education Level <span className="text-xs font-normal text-[#64748B]">(optional)</span>
            </label>
            <div className="space-y-2">
              <select
                value={eduStage || ''}
                onChange={e => { setEduStage(e.target.value as EducationStage || null); setEduYear(1) }}
                className="w-full h-10 rounded-xl border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.08)] bg-[#F8FAFC] dark:bg-[#0B0D14] px-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] focus:border-[#333EA9] focus:outline-none focus:ring-2 focus:ring-[#333EA9]/10"
              >
                <option value="">Select your education stage...</option>
                {STAGES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>

              {selectedStage && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#64748B]">Year:</span>
                  <div className="flex gap-1.5">
                    {Array.from({ length: selectedStage.years }, (_, i) => i + 1).map(y => (
                      <button
                        key={y}
                        onClick={() => setEduYear(y)}
                        className={`h-8 w-8 rounded-lg text-xs font-medium transition-all ${
                          eduYear === y
                            ? 'bg-[#333EA9] text-white shadow-sm'
                            : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#333EA9]/10 hover:text-[#333EA9] dark:bg-[#1E2235] dark:text-[#94A3B8]'
                        }`}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Goal Intent */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              <Target className="h-4 w-4 text-[#333EA9]" />
              What matters most to you?
            </label>
            <div className="flex flex-wrap gap-2">
              {GOALS.map(g => (
                <button
                  key={g.value}
                  onClick={() => setGoal(g.value)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    goal === g.value
                      ? 'bg-[#333EA9] text-white shadow-sm'
                      : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#333EA9]/10 hover:text-[#333EA9] dark:bg-[#1E2235] dark:text-[#94A3B8]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              <Sparkles className="h-4 w-4 text-[#333EA9]" />
              Interests
              {interests.length > 0 && (
                <span className="text-xs font-normal text-[#64748B]">({interests.length})</span>
              )}
            </label>

            {/* Selected interests */}
            <div className="flex min-h-[40px] flex-wrap gap-1.5 rounded-xl border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.08)] bg-[#F8FAFC] dark:bg-[#0B0D14] p-2">
              {interests.length === 0 && (
                <span className="flex items-center px-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  <Search className="mr-1.5 h-3 w-3" />
                  Search or tap to add interests...
                </span>
              )}
              <AnimatePresence>
                {interests.map(i => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#333EA9]/10 px-2.5 py-1 text-xs font-medium text-[#333EA9] cursor-pointer hover:bg-[#333EA9]/20"
                    onClick={() => toggleInterest(i)}
                  >
                    {i} <X className="h-3 w-3" />
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>

            {/* Interest search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                value={interestSearch}
                onChange={e => setInterestSearch(e.target.value)}
                placeholder="Search interests..."
                className="h-10 w-full rounded-xl border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.08)] bg-[#F8FAFC] pl-9 pr-3 text-sm dark:bg-[#0B0D14] dark:text-[#F1F5F9] focus:border-[#333EA9] focus:outline-none focus:ring-2 focus:ring-[#333EA9]/10"
              />
            </div>

            {/* Search results */}
            {interestSearch && filteredInterests.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-h-40 overflow-y-auto rounded-xl border border-[rgba(15,23,42,0.06)] bg-white p-1 shadow-lg dark:bg-[#12141E]"
              >
                {filteredInterests.map(i => (
                  <button
                    key={i}
                    onMouseDown={() => toggleInterest(i)}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm text-[#0F172A] hover:bg-[#F1F5F9] dark:text-[#F1F5F9] dark:hover:bg-[#1E2235]"
                  >
                    {i}
                  </button>
                ))}
              </motion.div>
            )}

            {/* Browse categories */}
            {!interestSearch && (
              <div>
                <button
                  onClick={() => setShowAllInterests(!showAllInterests)}
                  className="flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#333EA9]"
                >
                  <ChevronDown className={`h-3 w-3 transition-transform ${showAllInterests ? 'rotate-180' : ''}`} />
                  Browse by category
                </button>

                {showAllInterests && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-2 max-h-60 overflow-y-auto rounded-xl border border-[rgba(15,23,42,0.06)] bg-white p-3 shadow-lg dark:bg-[#12141E] space-y-3"
                  >
                    {Object.entries(INTEREST_CATEGORIES).map(([cat, items]) => (
                      <div key={cat}>
                        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">{cat}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {items.map(item => {
                            const selected = interests.includes(item)
                            return (
                              <button
                                key={item}
                                onClick={() => toggleInterest(item)}
                                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                                  selected
                                    ? 'bg-[#333EA9] text-white'
                                    : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#333EA9]/10 hover:text-[#333EA9] dark:bg-[#1E2235] dark:text-[#94A3B8]'
                                }`}
                              >
                                {item}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>
            )}
          </div>

          {/* Skills (optional) */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              <Target className="h-4 w-4 text-[#333EA9]" />
              Skills you already have <span className="text-xs font-normal text-[#64748B]">(optional)</span>
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                value={skillInput}
                onChange={e => {
                  const val = e.target.value
                  setSkillInput(val)
                  // Auto-add on comma or enter-like input
                  if (val.endsWith(',')) {
                    const skill = val.slice(0, -1).trim()
                    if (skill && !skills.includes(skill)) {
                      setSkills([...skills, skill])
                    }
                    setSkillInput('')
                  }
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter' && skillInput.trim()) {
                    const skill = skillInput.trim()
                    if (!skills.includes(skill)) {
                      setSkills([...skills, skill])
                    }
                    setSkillInput('')
                  }
                }}
                placeholder="Type a skill and press Enter..."
                className="h-10 w-full rounded-xl border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.08)] bg-[#F8FAFC] pl-9 pr-3 text-sm dark:bg-[#0B0D14] dark:text-[#F1F5F9] focus:border-[#333EA9] focus:outline-none focus:ring-2 focus:ring-[#333EA9]/10"
              />
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <AnimatePresence>
                  {skills.map(s => (
                    <motion.span
                      key={s}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#10B981]/10 px-2.5 py-1 text-xs font-medium text-[#10B981] cursor-pointer hover:bg-[#10B981]/20"
                      onClick={() => setSkills(skills.filter(x => x !== s))}
                    >
                      {s} <X className="h-3 w-3" />
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </>
      )}

      {/* Submit */}
      <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
        <button
          onClick={handleSubmit}
          disabled={!canSubmit || loading}
          className="w-full rounded-xl bg-gradient-to-r from-[#333EA9] to-[#00B4D8] py-3 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md hover:shadow-[#333EA9]/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" strokeDasharray="32" strokeDashoffset="32" strokeLinecap="round" /></svg>
              Analyzing...
            </span>
          ) : confused ? (
            'Start Discovery Quiz'
          ) : (
            'Discover My Career Path'
          )}
        </button>
      </motion.div>
    </div>
  )
}
