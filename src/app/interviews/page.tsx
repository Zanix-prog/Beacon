'use client'

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Mic, ChevronRight, Clock, Award, Brain, Send, ArrowLeft, MessageSquare, CheckCircle2, Sparkles, XCircle, AlertCircle } from "lucide-react"
import { useProgress } from "@/hooks/useProgress"

const questions = {
  technical: [
    "Explain the difference between var, let, and const in JavaScript",
    "What is the time complexity of binary search?",
    "Explain how REST APIs work",
    "What is the difference between SQL and NoSQL databases?",
    "Explain the concept of closure in JavaScript",
  ],
  behavioral: [
    "Tell me about a time you faced a challenge at work",
    "Describe a project you're most proud of",
    "How do you handle conflicts in a team?",
    "Tell me about a time you had to learn something quickly",
    "Describe your ideal work environment",
  ],
  general: [
    "Where do you see yourself in 5 years?",
    "Why did you choose your career path?",
    "What are your greatest strengths and weaknesses?",
    "Tell me about yourself",
    "Why should we hire you?",
  ],
}

const keywords: Record<string, string[]> = {
  "Explain the difference between var, let, and const in JavaScript":
    ["var", "let", "const", "scope", "hoist", "temporal dead zone", "block", "reassign", "function scoped", "block scoped", "redeclare"],
  "What is the time complexity of binary search?":
    ["O(log n)", "logarithmic", "log n", "log", "binary"],
  "Explain how REST APIs work":
    ["REST", "API", "HTTP", "GET", "POST", "PUT", "DELETE", "endpoint", "resource", "stateless", "JSON", "request", "response"],
  "What is the difference between SQL and NoSQL databases?":
    ["SQL", "NoSQL", "relational", "non-relational", "table", "document", "schema", "ACID", "scalability", "structured", "unstructured", "collection"],
  "Explain the concept of closure in JavaScript":
    ["closure", "function", "scope", "outer", "inner", "variable", "lexical", "environment", "remember", "access", "return"],
}

const typeConfig = {
  technical: { icon: Brain, label: "Technical", desc: "Problem-solving & technical concepts", color: "#333EA9", bg: "bg-[#333EA9]/10" },
  behavioral: { icon: MessageSquare, label: "Behavioral", desc: "Soft skills & past experiences", color: "#10B981", bg: "bg-[#10B981]/10" },
  general: { icon: Mic, label: "General", desc: "Common career & personal questions", color: "#8B5CF6", bg: "bg-[#8B5CF6]/10" },
}

function analyzeAnswer(q: string, a: string) {
  const wordCount = a.trim() ? a.trim().split(/\s+/).length : 0

  let score = 0
  let details: string[] = []

  if (wordCount === 0) {
    return { score: 0, label: "Not Answered", wordCount, details: ["No answer provided"], color: "#EF4444" }
  }

  if (wordCount < 5) {
    score = 1
    details.push("Answer is very short — try expanding with more detail")
  } else if (wordCount < 20) {
    score = 2
    details.push("Good start — add specific examples or explanation")
  } else if (wordCount < 50) {
    score = 3
    details.push("Solid response — well-structured")
  } else {
    score = 4
    details.push("Excellent depth — thorough and detailed")
  }

  const qKeywords = keywords[q]
  if (qKeywords) {
    const matched = qKeywords.filter(k => a.toLowerCase().includes(k.toLowerCase()))
    const matchRate = matched.length / qKeywords.length
    if (matchRate > 0.5) score = Math.min(4, score + 1)
    if (matched.length > 0) {
      details.push(`Key terms used: ${matched.slice(0, 5).join(", ")}`)
    }
  }

  const label = score >= 4 ? "Strong" : score >= 2 ? "Needs Work" : "Brief"
  const color = score >= 4 ? "#10B981" : score >= 2 ? "#F59E0B" : "#EF4444"

  return { score: Math.min(4, score), label, wordCount, details, color }
}

export default function InterviewsPage() {
  const router = useRouter()
  const { progress, updateProgress } = useProgress()
  const [started, setStarted] = useState(false)
  const [type, setType] = useState<"technical" | "behavioral" | "general">("technical")
  const [qIndex, setQIndex] = useState(0)
  const [answer, setAnswer] = useState("")
  const [answers, setAnswers] = useState<{ q: string; a: string }[]>([])
  const [completed, setCompleted] = useState(false)

  const currentQuestions = questions[type]
  const cfg = typeConfig[type]

  const handleStart = (t: typeof type) => { setType(t); setStarted(true); setQIndex(0); setAnswers([]); setCompleted(false); setAnswer("") }

  const handleNext = async () => {
    setAnswers([...answers, { q: currentQuestions[qIndex], a: answer }])
    setAnswer("")
    if (qIndex < currentQuestions.length - 1) setQIndex(qIndex + 1)
    else {
      setCompleted(true)
      if (updateProgress) {
        updateProgress({ interviews_completed: (progress?.interviews_completed || 0) + 1, interview_readiness: Math.min(100, (progress?.interview_readiness || 0) + 15) })
      }
    }
  }

  const handleBack = () => { if (qIndex > 0) setQIndex(qIndex - 1) }

  const analysis = useMemo(() => {
    if (!completed) return null
    const results = answers.map(a => ({ ...a, ...analyzeAnswer(a.q, a.a) }))
    const totalScore = results.reduce((s, r) => s + r.score, 0)
    const maxScore = results.length * 4
    const pct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0
    return { results, totalScore, maxScore, pct }
  }, [completed, answers])

  const stats = [
    { icon: Mic, label: "Completed", value: String(progress?.interviews_completed || 0), color: "#333EA9" },
    { icon: Brain, label: "Readiness", value: (progress?.interview_readiness || 0) + '%', color: "#10B981" },
    { icon: Clock, label: "Best Score", value: (progress?.interviews_completed || 0) > 0 ? Math.round((progress?.total_interview_score || 0) / Math.max(progress?.interviews_completed || 1, 1)) + '%' : '--', color: "#8B5CF6" },
    { icon: Award, label: "Total Practice", value: String(progress?.total_interview_score || 0), color: "#F59E0B" },
  ]

  if (completed && analysis) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <Card className="overflow-hidden border-0 shadow-lg">
          <div className="bg-gradient-to-r from-[#333EA9] to-[#99B4E4] px-8 py-10 text-white text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15 }} className="mx-auto flex size-16 items-center justify-center rounded-full bg-white/20 mb-4">
              <Award className="size-8" />
            </motion.div>
            <h2 className="text-2xl font-bold">Practice Complete</h2>
            <p className="text-white/80 mt-1">{typeConfig[type].label} · {currentQuestions.length} questions</p>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-center gap-8 mb-6">
              <div className="text-center">
                <div className="flex size-20 items-center justify-center rounded-full bg-[#F1F5F9] dark:bg-[#1E293B]">
                  <span className={`text-3xl font-bold ${analysis.pct >= 70 ? "text-[#10B981]" : analysis.pct >= 40 ? "text-[#F59E0B]" : "text-[#EF4444]"}`}>
                    {analysis.pct}%
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mt-1">Quality</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="flex items-center gap-1.5 text-[#10B981] justify-center"><CheckCircle2 className="size-4" /><span className="font-bold text-lg">{analysis.results.filter(r => r.score >= 3).length}</span></div>
                  <p className="text-xs text-[#64748B]">Strong</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center gap-1.5 text-[#EF4444] justify-center"><XCircle className="size-4" /><span className="font-bold text-lg">{analysis.results.filter(r => r.score < 2).length}</span></div>
                  <p className="text-xs text-[#64748B]">Needs Work</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-[#0F172A] dark:text-white">Answer Review</h3>
              {analysis.results.map((r, i) => (
                <div key={i} className="rounded-lg border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#0F172A] dark:text-white">Q{i + 1}: {r.q}</p>
                      <p className="mt-1 text-sm text-[#64748B]">{r.a || <span className="italic">No answer provided</span>}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <Badge className={`border-0 text-xs ${r.label === "Strong" ? "bg-[#10B981]/10 text-[#10B981]" : r.label === "Needs Work" ? "bg-[#F59E0B]/10 text-[#F59E0B]" : "bg-[#EF4444]/10 text-[#EF4444]"}`}>
                        {r.label}
                      </Badge>
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">{r.wordCount} words</p>
                    </div>
                  </div>
                  {r.details.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {r.details.map((d, j) => (
                        <span key={j} className="text-[11px] text-[#64748B] bg-[#F1F5F9] dark:bg-[#1E293B] rounded-md px-2 py-0.5">{d}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={() => setStarted(false)} variant="outline" className="flex-1">Try Another Type</Button>
              <Button onClick={() => router.push("/dashboard")} variant="shader" className="flex-1">Back to Dashboard</Button>
            </div>
          </div>
        </Card>
      </motion.div>
    )
  }

  if (started) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => { if (qIndex === 0) setStarted(false); else handleBack() }} className="shrink-0">
            <ArrowLeft className="size-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">{cfg.label} Interview</h2>
              <Badge className={`${cfg.bg} border-0`} style={{ color: cfg.color }}>{type}</Badge>
            </div>
            <div className="flex items-center gap-3">
              <Progress value={((qIndex + 1) / currentQuestions.length) * 100} className="h-1.5 flex-1" />
              <span className="text-xs text-[#64748B] shrink-0">{qIndex + 1} / {currentQuestions.length}</span>
            </div>
          </div>
        </div>

        <Card className="overflow-hidden border-0 shadow-lg">
          <div className="p-1" style={{ background: `linear-gradient(135deg, ${cfg.color}, ${cfg.color}88)` }} />
          <div className="p-6 space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: cfg.color + "15", color: cfg.color }}>
                <cfg.icon className="size-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider">Question {qIndex + 1}</p>
                <p className="mt-1 text-lg font-semibold text-[#0F172A] dark:text-white">{currentQuestions[qIndex]}</p>
              </div>
            </div>
            <Textarea
              placeholder="Type your answer here..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="min-h-[160px] border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] focus-visible:border-[#333EA9] focus-visible:ring-1 focus-visible:ring-[#333EA9]/20"
            />
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#64748B]">{answer.length > 0 ? `${answer.trim().split(/\s+/).filter(Boolean).length} words` : "Start typing to practice"}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setAnswer("")} disabled={!answer}>Clear</Button>
                <Button onClick={handleNext} style={{ backgroundColor: cfg.color }} className="gap-2 text-white">
                  {qIndex < currentQuestions.length - 1 ? "Next" : "Complete"} <Send className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-[#333EA9] to-[#99B4E4] px-8 py-12 text-white">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Badge className="mb-4 bg-white/15 text-white border-0 hover:bg-white/20">
            <Sparkles className="mr-1 size-3" /> Practice Makes Progress
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight">Interview Coach</h1>
          <p className="mt-2 text-white/80 max-w-lg">Practice mock interviews with curated questions. Build confidence, sharpen your answers.</p>
        </motion.div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] p-4 flex items-center gap-3 hover:shadow-md transition-all">
            <div className="rounded-lg p-2.5" style={{ backgroundColor: s.color + "12" }}>
              <s.icon className="size-5" style={{ color: s.color }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{s.value}</p>
              <p className="text-xs text-[#64748B]">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-bold text-[#0F172A] dark:text-white mb-4">Choose Interview Type</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {(Object.entries(typeConfig) as [string, typeof typeConfig.technical][]).map(([key, cfg]) => (
            <motion.button
              key={key}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleStart(key as any)}
              className="text-left"
            >
              <Card className="h-full border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] p-6 hover:shadow-lg transition-all cursor-pointer">
                <div className="flex size-12 items-center justify-center rounded-xl mb-4" style={{ backgroundColor: cfg.color + "12" }}>
                  <cfg.icon className="size-6" style={{ color: cfg.color }} />
                </div>
                <h3 className="font-semibold text-[#0F172A] dark:text-white">{cfg.label}</h3>
                <p className="mt-1 text-sm text-[#64748B]">{cfg.desc}</p>
                <div className="mt-4 flex items-center gap-1.5 text-sm font-medium" style={{ color: cfg.color }}>
                  {questions[key as keyof typeof questions].length} questions <ChevronRight className="size-3.5" />
                </div>
              </Card>
            </motion.button>
          ))}
        </div>
      </div>

      {(progress?.interviews_completed || 0) > 0 && (
        <Card className="border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#333EA9]/10 p-2.5">
                <Award className="size-5 text-[#333EA9]" />
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A] dark:text-white">Practice History</h3>
                <p className="text-sm text-[#64748B]">You&apos;ve completed {progress?.interviews_completed} interview{progress?.interviews_completed !== 1 ? 's' : ''} so far. Keep going!</p>
              </div>
            </div>
            <Button onClick={() => handleStart("technical")} variant="shader" className="shrink-0 gap-1">
              Practice Again <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </Card>
      )}
    </motion.div>
  )
}
