'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CareerInput } from '@/components/discovery/career-input'
import { DiscoveryQuiz } from '@/components/discovery/discovery-quiz'
import { RecommendationResults } from '@/components/discovery/recommendation-results'
import type { RecommendationResult, GeneratedRoadmap, DiscoveryQuestion } from '@/lib/recommendation'
import { Sparkles, ArrowRight, Target, Loader2, Compass, Zap, Brain } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { trackAnalyticsEvent } from '@/components/analytics-tracker'

const easeOut = [0.25, 0.1, 0.25, 1] as [number, number, number, number]

const steps = [
  { icon: Compass, label: 'Your Profile', color: '#333EA9' },
  { icon: Brain, label: 'AI Matching', color: '#00B4D8' },
  { icon: Zap, label: 'Results', color: '#10B981' },
]

export default function SimulatorPage() {
  const router = useRouter()
  const [result, setResult] = useState<RecommendationResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [showQuiz, setShowQuiz] = useState(false)
  const [questions, setQuestions] = useState<DiscoveryQuestion[]>([])

  useEffect(() => {
    if (showQuiz && questions.length === 0) {
      fetch('/api/recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'questions', count: 3 }),
      }).then(r => r.json()).then(data => {
        if (data.questions) setQuestions(data.questions)
      })
    }
  }, [showQuiz, questions.length])

  const handleRecommend = async (input: {
    stream: string | null
    interests: string[]
    skills: string[]
    goal: string | null
    confused: boolean
    education?: { stage: string; year: number; stream: string; goal: string | null; experienceLevel: string } | null
  }) => {
    if (input.confused) {
      setShowQuiz(true)
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const res = await fetch('/api/recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'recommend',
          input: {
            stream: input.stream,
            interests: input.interests,
            skills: input.skills.length > 0 ? input.skills : undefined,
            goal: input.goal,
            confused: false,
            education: input.education || undefined,
          },
          options: { topCareers: 6, includeRoadmap: true },
        }),
      })
      const data = await res.json()
      setResult(data)
      trackAnalyticsEvent('simulator.used', {
        stream: input.stream,
        interestCount: input.interests.length,
        hasSkills: input.skills.length > 0,
      })
    } catch (e) {
      console.error('Recommendation failed:', e)
    }
    setLoading(false)
  }

  const handleQuizComplete = async (answers: Record<string, string>) => {
    setLoading(true)
    try {
      const res = await fetch('/api/recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'discovery', answers }),
      })
      const data = await res.json()
      setResult(data)
      setShowQuiz(false)
      trackAnalyticsEvent('simulator.used', { mode: 'discovery', answerCount: Object.keys(answers).length })
    } catch (e) {
      console.error('Discovery failed:', e)
    }
    setLoading(false)
  }

  const handleViewRoadmap = (roadmap: GeneratedRoadmap) => {
    trackAnalyticsEvent('roadmap.generated', { careerId: roadmap.careerId, careerTitle: roadmap.careerTitle })
    router.push(`/roadmaps?generate=${roadmap.careerId}`)
  }

  const handleReset = () => {
    setResult(null)
    setShowQuiz(false)
    setQuestions([])
  }

  return (
    <div className="space-y-10">
      {/* Premium Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: easeOut }}
        className="relative overflow-hidden rounded-3xl border border-[#333EA9]/10 bg-gradient-to-br from-[#333EA9] via-[#333EA9] to-[#1A237E] p-8 sm:p-12"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,rgba(255,255,255,0.12),transparent_60%)]" />
        <div className="absolute top-0 left-1/2 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        <motion.div
          className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white/5 blur-3xl"
          animate={{ x: [0, -10, 5, 0], y: [0, 8, -5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-white/5 blur-3xl"
          animate={{ x: [0, 10, -5, 0], y: [0, -8, 10, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm border border-white/10">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered Career Intelligence
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Discover Your
            <br />
            <span className="text-[#00B4D8]">Career Path</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-3 max-w-2xl text-lg text-white/70"
          >
            Tell us about your stream, interests, and goals. Our graph-based
            engine matches you with careers that fit your unique profile.
          </motion.p>

          {/* Steps indicator */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mt-6 flex flex-wrap items-center gap-3 sm:gap-5 text-sm text-white/60"
          >
            {steps.map((step, i) => (
              <div key={step.label} className="flex items-center gap-2">
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white border border-white/15"
                  style={{ backgroundColor: `${step.color}40` }}
                >
                  {i + 1}
                </div>
                <span className="hidden sm:inline">{step.label}</span>
                {i < steps.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-white/30 hidden sm:block" />
                )}
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Content area */}
      <div className={result ? "w-full" : "grid gap-6 lg:grid-cols-3"}>
        {/* Left sidebar — Input */}
        {!result && (
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: easeOut }}
              className="glass-card rounded-2xl p-5"
            >
              <AnimatePresence mode="wait">
                {showQuiz ? (
                  <motion.div
                    key="quiz"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <h3 className="mb-4 text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Quick Discovery</h3>
                    {questions.length > 0 ? (
                      <DiscoveryQuiz
                        questions={questions}
                        onComplete={handleQuizComplete}
                        onBack={() => setShowQuiz(false)}
                      />
                    ) : (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-[#333EA9]" />
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <CareerInput onRecommend={handleRecommend} loading={loading} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}

        {/* Right area — Results or placeholder */}
        <div className={result ? "w-full max-w-full overflow-x-hidden" : "lg:col-span-2"}>
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[400px] items-center justify-center rounded-2xl glass-card"
              >
                <div className="flex flex-col items-center gap-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  >
                    <Loader2 className="h-10 w-10 text-[#333EA9]" />
                  </motion.div>
                  <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Analyzing your profile...</p>
                </div>
              </motion.div>
            ) : result ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="w-full max-w-full"
              >
                <RecommendationResults
                  result={result}
                  onReset={handleReset}
                  onViewRoadmap={handleViewRoadmap}
                />
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[400px] items-center justify-center rounded-2xl glass-card"
              >
                <div className="max-w-sm space-y-6 text-center p-8">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                    className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#333EA9]/10 to-[#00B4D8]/10"
                  >
                    <Target className="h-8 w-8 text-[#333EA9]" />
                  </motion.div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Ready to Discover Your Path?
                    </h3>
                    <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                      Fill in your profile on the left to see personalized career matches ranked by fit score.
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#F1F5F9]/80 dark:bg-[#1E2235]/80 p-4 text-left text-xs">
                    <div>
                      <p className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">Stream + Interests</p>
                      <p className="mt-0.5 text-[#64748B]">Multi-input system</p>
                    </div>
                    <div>
                      <p className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">Scored Matches</p>
                      <p className="mt-0.5 text-[#64748B]">4-factor weighted scoring</p>
                    </div>
                    <div>
                      <p className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">5-Phase Roadmap</p>
                      <p className="mt-0.5 text-[#64748B]">Structured learning plan</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
