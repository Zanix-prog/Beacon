'use client'

import { useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { FileText, Sparkles, Shield, RefreshCw, AlertCircle, CheckCircle2, Zap, Briefcase } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ApiKeySetup } from "@/components/resume/api-key-setup"
import { FileUploadArea } from "@/components/resume/file-upload-area"
import { GroqDashboard } from "@/components/resume/groq-dashboard"
import { PrivacyControls } from "@/components/resume/privacy-controls"

type PagePhase = 'loading' | 'setup-key' | 'ready' | 'analyzing' | 'results' | 'error'

interface GroqResult {
  score: number
  missingKeywords: string[]
  summary: string
}

export default function ResumePage() {
  const [phase, setPhase] = useState<PagePhase>('loading')
  const [groqStatus, setGroqStatus] = useState({ hasKey: false, keyValid: true, connected: false, connectedAt: null as string | null })
  const [hasHistory, setHasHistory] = useState(false)

  const [uploadProgress, setUploadProgress] = useState('')
  const [analysisStage, setAnalysisStage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [groqResult, setGroqResult] = useState<GroqResult | null>(null)
  const [analysisFilename, setAnalysisFilename] = useState('')
  const [analysisDate, setAnalysisDate] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [showJdInput, setShowJdInput] = useState(false)

  const loadSettings = useCallback(async () => {
    setPhase('loading')
    try {
      const res = await fetch('/api/resume/settings')
      if (!res.ok) throw new Error('Failed to load settings')
      const data = await res.json()
      const hasKey = data.groq?.hasKey || false
      const keyValid = data.groq?.keyValid !== false
      setGroqStatus({
        hasKey,
        keyValid,
        connected: data.groq?.connected || false,
        connectedAt: data.groq?.connectedAt || null,
      })

      const histRes = await fetch('/api/resume/history')
      if (histRes.ok) {
        const histData = await histRes.json()
        setHasHistory(histData.analyses?.length > 0)
      }

      if (hasKey && !keyValid) {
        setPhase('setup-key')
      } else {
        setPhase(hasKey ? 'ready' : 'setup-key')
      }
    } catch {
      setPhase('error')
      setErrorMessage('Failed to load your settings. Please refresh.')
    }
  }, [])

  useEffect(() => { loadSettings() }, [loadSettings])

  const handleKeySaved = () => {
    setGroqStatus(prev => ({ ...prev, hasKey: true, keyValid: true, connected: true }))
    setPhase('ready')
  }

  const handleKeyRemoved = () => {
    setGroqStatus({ hasKey: false, keyValid: true, connected: false, connectedAt: null })
    setPhase('setup-key')
  }

  const handleDataCleared = () => {
    setGroqResult(null)
    setHasHistory(false)
    loadSettings()
  }

  const handleFileSelected = async (file: File) => {
    setPhase('analyzing')
    setErrorMessage('')
    setGroqResult(null)
    setUploadProgress('Reading your resume...')
    setAnalysisStage('extracting')

    const progressMessages = [
      { stage: 'extracting', msg: 'Reading your resume...', delay: 2000 },
      { stage: 'connecting', msg: 'Connecting to Groq AI...', delay: 5000 },
      { stage: 'analyzing', msg: 'Analyzing your resume against best practices...', delay: 15000 },
      { stage: 'waiting', msg: 'AI is processing your resume...', delay: 30000 },
      { stage: 'still-going', msg: 'Still working! Groq is generating your report...', delay: 50000 },
    ]
    const timers: ReturnType<typeof setTimeout>[] = []
    let elapsed = 0
    for (const p of progressMessages) {
      elapsed += p.delay
      const timer = setTimeout(() => {
        setAnalysisStage(p.stage)
        setUploadProgress(p.msg)
      }, elapsed)
      timers.push(timer)
    }

    try {
      const formData = new FormData()
      formData.append('file', file)
      if (jobDescription.trim()) {
        formData.append('jobDescription', jobDescription.trim())
      }

      const res = await fetch('/api/resume/analyze-groq', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      timers.forEach(t => clearTimeout(t))

      if (!res.ok) {
        if (res.status === 400) throw new Error(data.error || 'Invalid request.')
        if (res.status === 429) throw new Error('Groq rate limit hit. Wait a moment and try again.')
        throw new Error(data.error || 'Analysis failed.')
      }

      setGroqResult({
        score: data.analysis.ats_score,
        missingKeywords: data.analysis.missingKeywords || [],
        summary: data.analysis.summary || '',
      })
      setAnalysisFilename(file.name)
      setAnalysisDate(data.analyzed_at)
      setHasHistory(true)
      setPhase('results')
    } catch (e: any) {
      timers.forEach(t => clearTimeout(t))
      setErrorMessage(e.message || 'Something went wrong.')
      setPhase('error')
    }
  }

  const handleRetry = () => {
    setPhase(groqStatus.hasKey ? 'ready' : 'setup-key')
    setErrorMessage('')
    setGroqResult(null)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#6D28D9] px-8 py-8">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="relative">
          <Badge className="mb-3 bg-white/15 text-white border-0 hover:bg-white/20 inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3" /> Resume Intelligence
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-white">Resume Analysis</h1>
          <p className="mt-2 text-white/80 max-w-xl text-sm leading-relaxed">
            AI-powered resume analysis using Groq. Upload a screenshot of your resume, optionally add a job description, and get an honest ATS score with actionable improvements.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          {phase !== 'loading' && phase !== 'analyzing' && (
            <>
              {/* API Key Setup — Groq only */}
              <ApiKeySetup
                groq={groqStatus}
                onKeySaved={handleKeySaved}
                onKeyRemoved={handleKeyRemoved}
              />

              {phase === 'ready' && (
                <>
                  {/* File Upload */}
                  <FileUploadArea
                    onFileSelected={handleFileSelected}
                    isProcessing={false}
                    uploadProgress=""
                  />

                  {/* Job Description Toggle */}
                  <div className="rounded-xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A] p-4">
                    <button
                      onClick={() => setShowJdInput(!showJdInput)}
                      className="flex w-full items-center justify-between text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B82F6]/10">
                          <Briefcase className="h-4 w-4 text-[#3B82F6]" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                            Job Description {jobDescription ? '(Added)' : '(Optional)'}
                          </p>
                          <p className="text-xs text-[#64748B]">Get a targeted analysis against a specific role</p>
                        </div>
                      </div>
                      {showJdInput ? (
                        <span className="text-xs text-[#64748B]">▲</span>
                      ) : (
                        <span className="text-xs text-[#64748B]">▼</span>
                      )}
                    </button>
                    <AnimatePresence>
                      {showJdInput && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            placeholder="Paste the job description here to get a targeted ATS comparison..."
                            className="mt-4 w-full h-48 rounded-lg border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#F8FAFC] dark:bg-[#12141E] p-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] outline-none transition-all focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]/20 resize-none"
                          />
                          {jobDescription && (
                            <div className="mt-2 flex items-center gap-2 text-xs text-[#10B981]">
                              <CheckCircle2 className="h-3 w-3" />
                              {jobDescription.length} chars — will be compared against your resume
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Groq Info */}
                  <div className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-gradient-to-r from-[#8B5CF6]/5 to-transparent p-4">
                    <div className="flex items-start gap-3">
                      <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]" />
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Powered by Groq AI</p>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          Using llama-3.3-70b-versatile for fast, accurate resume analysis with JSON mode.
                          Analyses are processed server-side — your data stays private.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {(phase === 'results' || phase === 'error') && (
                <PrivacyControls
                  hasKey={groqStatus.hasKey}
                  hasHistory={hasHistory}
                  onDataCleared={handleDataCleared}
                  onKeyRemoved={handleKeyRemoved}
                />
              )}
            </>
          )}
        </div>

        <div className="lg:col-span-3 min-h-[400px]">
          <AnimatePresence mode="wait">
            {phase === 'loading' && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-24"
              >
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
                  <Zap className="h-12 w-12 text-[#8B5CF6]/40" />
                </motion.div>
                <p className="mt-4 text-sm text-[#64748B]">Loading your workspace...</p>
              </motion.div>
            )}

            {phase === 'setup-key' && (
              <motion.div key="setup-key" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                className="flex flex-col items-center justify-center rounded-2xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A] px-8 py-16 text-center"
              >
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.1 }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B5CF6]/10 to-[#3B82F6]/10 mb-5"
                >
                  <Zap className="h-8 w-8 text-[#8B5CF6]" />
                </motion.div>
                <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">Powered by Groq AI</h2>
                <p className="mt-2 text-sm text-[#64748B] max-w-sm mx-auto leading-relaxed">
                  Beacon uses Groq&apos;s llama-3.3-70b model for resume analysis. Add your Groq API key to get started.
                </p>
                <p className="mt-6 text-xs text-[#94A3B8]">Set up your API key using the guide on the left.</p>
              </motion.div>
            )}

            {phase === 'ready' && !groqResult && (
              <motion.div key="ready" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                className="flex flex-col items-center justify-center rounded-2xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A] px-8 py-16 text-center"
              >
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.1 }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B5CF6]/10 to-[#3B82F6]/10 mb-5"
                >
                  <FileText className="h-8 w-8 text-[#8B5CF6]" />
                </motion.div>
                <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">Ready to Analyze</h2>
                <p className="mt-2 text-sm text-[#64748B] max-w-sm mx-auto leading-relaxed">
                  Upload a PNG or JPG screenshot of your resume. Optionally add a job description for a targeted ATS comparison.
                  Get an honest score, missing keywords, and actionable fixes.
                </p>
                <div className="mt-6 flex items-center gap-2 text-xs text-[#8B5CF6]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Groq AI ready — llama-3.3-70b
                </div>
              </motion.div>
            )}

            {phase === 'analyzing' && (
              <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center rounded-2xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A] px-8 py-20 text-center"
              >
                <div className="relative mb-6">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    className="flex h-20 w-20 items-center justify-center"
                  >
                    <div className="absolute inset-0 rounded-full border-4 border-[#F1F5F9] dark:border-[#1E293B]" />
                    <motion.div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#8B5CF6]"
                      animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    />
                    <Zap className="h-8 w-8 text-[#8B5CF6]" />
                  </motion.div>
                  <motion.div className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#10B981] text-white"
                    initial={{ scale: 0 }} animate={{ scale: [0, 1, 1, 1] }} transition={{ delay: 2, duration: 0.3 }}
                  >
                    <Shield className="h-3 w-3" />
                  </motion.div>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">Analyzing Your Resume</h3>
                <p className="mt-1 text-sm text-[#64748B] max-w-xs mx-auto">{uploadProgress}</p>

                <div className="mt-6 flex items-center gap-2 text-[11px] text-[#64748B]">
                  <motion.div
                    className={`h-1.5 w-1.5 rounded-full ${
                      analysisStage === 'extracting' ? 'bg-[#8B5CF6]' :
                      analysisStage === 'connecting' ? 'bg-[#3B82F6]' :
                      analysisStage === 'analyzing' ? 'bg-[#8B5CF6]' : 'bg-[#F59E0B]'
                    }`}
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  {analysisStage === 'extracting' && 'Extracting text from your image...'}
                  {analysisStage === 'connecting' && 'Connecting to Groq AI...'}
                  {analysisStage === 'analyzing' && 'Generating your analysis report...'}
                  {analysisStage === 'waiting' && 'Processing your resume against best practices...'}
                  {analysisStage === 'still-going' && 'Finalizing your report...'}
                </div>

                <div className="mt-4 flex justify-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <motion.div key={i} className="h-2 w-2 rounded-full bg-[#8B5CF6]"
                      animate={{ y: [0, -8, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
                <p className="mt-8 text-[10px] text-[#94A3B8]">Groq AI is fast — results usually in 5-15 seconds</p>
                <p className="mt-0.5 text-[10px] text-[#94A3B8]">
                  {jobDescription ? 'Comparing against job description' : 'Analyzing against general best practices'}
                </p>
              </motion.div>
            )}

            {phase === 'results' && groqResult && (
              <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <GroqDashboard
                  result={groqResult}
                  filename={analysisFilename}
                  analyzedAt={analysisDate}
                  jobDescription={jobDescription}
                  onReset={handleRetry}
                />
              </motion.div>
            )}

            {phase === 'error' && (
              <motion.div key="error" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                className="flex flex-col items-center justify-center rounded-2xl border border-[rgba(239,68,68,0.15)] dark:border-[rgba(239,68,68,0.15)] bg-white dark:bg-[#0F172A] px-8 py-16 text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EF4444]/10 mb-5">
                  <AlertCircle className="h-8 w-8 text-[#EF4444]" />
                </div>
                <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">Something Went Wrong</h2>
                <p className="mt-2 text-sm text-[#64748B] max-w-sm mx-auto leading-relaxed">{errorMessage}</p>
                <div className="mt-6 flex items-center gap-3">
                  <Button onClick={handleRetry} className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white gap-2">
                    <RefreshCw className="h-4 w-4" /> Try Again
                  </Button>
                  <Button onClick={loadSettings} variant="outline" className="gap-2">
                    <RefreshCw className="h-4 w-4" /> Reload
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}
