'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  Mail,
  ShieldCheck,
  Sparkles,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import { oAuthSignIn } from '@/lib/auth/actions'
import { createClient } from '@/lib/supabase/client'

const easeOut = [0.25, 0.1, 0.25, 1] as [number, number, number, number]

const features = [
  { title: 'Career Discovery', desc: 'Find paths that fit you' },
  { title: 'Smart Roadmaps', desc: 'Step-by-step learning plans' },
  { title: 'Skill Gap Analysis', desc: 'Know what to learn next' },
  { title: 'Resume AI', desc: 'ATS analysis & scoring' },
  { title: 'Interview Coach', desc: 'Practice with feedback' },
  { title: 'Future Simulator', desc: 'Explore career futures' },
]

export default function LoginPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [needsVerification, setNeedsVerification] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!authLoading && user) router.replace('/dashboard')
  }, [user, authLoading, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setNeedsVerification(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setSubmitting(false)

    if (error) {
      if (error.message.includes('Email not confirmed')) {
        setNeedsVerification(email)
        toast.error('Please verify your email before signing in.')
      } else {
        toast.error('Invalid email or password.')
      }
    }
  }

  async function handleOAuth(provider: 'google' | 'github') {
    setSubmitting(true)
    const result = await oAuthSignIn(provider, window.location.origin)
    setSubmitting(false)
    if (result?.error) {
      toast.error(result.error)
    } else if (result?.url) {
      window.location.href = result.url
    }
  }

  async function handleResendVerification() {
    if (!needsVerification) return
    const { resendVerification } = await import('@/lib/auth/actions')
    const result = await resendVerification(needsVerification)
    if (result.success) {
      toast.success('Verification email sent! Check your inbox.')
    } else {
      toast.error(result.error || 'Failed to resend.')
    }
  }

  if (authLoading) return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-[#333EA9]" />
    </div>
  )

  if (user) return null

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F8FAFC] dark:bg-[#0B0D14]">
      {/* BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Blue Glow */}
        <div className="absolute top-[-120px] left-[-120px] h-[400px] w-[400px] rounded-full bg-blue-500/20 dark:bg-blue-500/10 blur-3xl" />
        <div className="absolute bottom-[-150px] right-[-100px] h-[450px] w-[450px] rounded-full bg-cyan-400/20 dark:bg-cyan-400/10 blur-3xl" />

        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.4] dark:opacity-[0.15]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #2563eb10 1px, transparent 1px), linear-gradient(to bottom, #2563eb10 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Floating Lines */}
        <svg
          className="absolute top-0 left-0 h-full w-full opacity-20 dark:opacity-10"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M0 120 Q 300 20 700 180 T 1600 200"
            stroke="#2563eb"
            strokeWidth="2"
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2, ease: 'easeInOut' }}
          />
          <motion.path
            d="M0 320 Q 500 150 900 400 T 1600 420"
            stroke="#60a5fa"
            strokeWidth="2"
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2.5, delay: 0.3, ease: 'easeInOut' }}
          />
        </svg>
      </div>

      {/* CONTENT */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: easeOut }}
          className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-[#2563eb]/10 dark:border-white/5 bg-white/70 dark:bg-[#12141E]/70 shadow-2xl backdrop-blur-2xl lg:grid-cols-2"
        >
          {/* LEFT SIDE — Brand Showcase */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-10 text-white lg:flex">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mb-4 flex items-center gap-3"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md">
                  <Sparkles className="h-7 w-7" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Beacon</h1>
                  <p className="text-sm text-blue-100">AI Career Guidance Platform</p>
                </div>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="max-w-md text-4xl font-bold leading-tight sm:text-5xl"
              >
                Shape your future with AI-powered career guidance.
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-3 max-w-md text-sm text-blue-100/80 leading-relaxed"
              >
                Discover career paths, analyze your resume, practice interviews,
                and track your growth — powered by intelligent matching.
              </motion.p>

              {/* FEATURES */}
              <div className="mt-6 space-y-2.5">
                {features.map((item, i) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.07 }}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-2.5 backdrop-blur-md"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-200" />
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="text-xs text-blue-100/70">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE — Login Form */}
          <div className="flex items-center justify-center bg-white/80 dark:bg-transparent p-8 md:p-12">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="w-full max-w-md"
            >
              <div className="mb-8 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                  className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/30"
                >
                  <Sparkles className="h-8 w-8 text-white" />
                </motion.div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-[#F1F5F9]">Welcome Back</h2>
                <p className="mt-2 text-gray-500 dark:text-[#94A3B8]">Login to continue your Beacon journey</p>
              </div>

              {/* SOCIAL LOGIN */}
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <motion.button
                    whileHover={{ scale: 1.01, y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleOAuth('google')}
                    disabled={submitting}
                    className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-3 font-medium text-gray-700 dark:text-[#E2E8F0] text-sm transition-all hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-white/10 disabled:opacity-50"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                    <span>Google</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.01, y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleOAuth('github')}
                    disabled={submitting}
                    className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-3 font-medium text-gray-700 dark:text-[#E2E8F0] text-sm transition-all hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-white/10 disabled:opacity-50"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" /></svg>
                    <span>GitHub</span>
                  </motion.button>
                </div>

                {/* DIVIDER */}
                <div className="my-5 flex items-center gap-3 px-1">
                  <div className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
                  <span className="text-xs font-medium text-gray-400 dark:text-[#64748B] tracking-wider uppercase">or continue with</span>
                  <div className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
                </div>
              </div>

              {/* FORM */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#E2E8F0]">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-[#64748B]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-3.5 pl-11 pr-4 text-gray-900 dark:text-[#F1F5F9] placeholder-gray-400 dark:placeholder-[#64748B] outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-sm font-medium text-gray-700 dark:text-[#E2E8F0]">
                      Password
                    </label>
                    <Link
                      href="/auth/reset-password"
                      className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <svg className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-[#64748B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-3.5 pl-11 pr-11 text-gray-900 dark:text-[#F1F5F9] placeholder-gray-400 dark:placeholder-[#64748B] outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-[#94A3B8]"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {needsVerification && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 p-3.5 text-sm">
                        <p className="text-amber-800 dark:text-amber-200">
                          Please verify your email.{' '}
                          <button
                            type="button"
                            onClick={handleResendVerification}
                            className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            Resend verification
                          </button>
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:shadow-xl hover:shadow-blue-500/40 disabled:opacity-70"
                >
                  {submitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      Login to Beacon
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </motion.button>
              </form>

              <p className="mt-7 text-center text-sm text-gray-500 dark:text-[#64748B]">
                Don&apos;t have an account?{' '}
                <Link
                  href="/auth/signup"
                  className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  Create one
                </Link>
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
