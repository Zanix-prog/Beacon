'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Loader2, Eye, EyeOff, CheckCircle, XCircle, ArrowRight, Mail, Lock, User, Sparkles } from 'lucide-react'
import { signup, checkUsername } from '@/lib/auth/actions'
import { oAuthSignIn } from '@/lib/auth/actions'
import { PasswordStrength } from '@/components/auth/password-strength'
import { signupSchema } from '@/lib/auth/schemas'

const easeOut = [0.25, 0.1, 0.25, 1] as [number, number, number, number]

export default function SignupPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [successEmail, setSuccessEmail] = useState<string | null>(null)

  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
  const [checkingUsername, setCheckingUsername] = useState(false)
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [passwordMatch, setPasswordMatch] = useState<boolean | null>(null)

  useEffect(() => {
    if (!authLoading && user) router.replace('/dashboard')
  }, [user, authLoading, router])

  const debouncedCheckUsername = useCallback(
    (() => {
      let timer: NodeJS.Timeout
      return (value: string) => {
        clearTimeout(timer)
        if (value.length < 3) {
          setUsernameAvailable(null)
          setUsernameError(null)
          return
        }
        timer = setTimeout(async () => {
          setCheckingUsername(true)
          const result = await checkUsername(value)
          setUsernameAvailable(result.available)
          setUsernameError(result.error || null)
          setCheckingUsername(false)
        }, 400)
      }
    })(),
    []
  )

  function handleUsernameChange(value: string) {
    if (!/^[a-zA-Z0-9_]*$/.test(value) && value.length > 0) return
    setUsername(value)
    if (value.length < 3) {
      setUsernameAvailable(null)
      setUsernameError(null)
      return
    }
    debouncedCheckUsername(value)
  }

  useEffect(() => {
    if (!confirmPassword || !password) {
      setPasswordMatch(null)
      return
    }
    setPasswordMatch(password === confirmPassword)
  }, [password, confirmPassword])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrors({})
    const validation = signupSchema.safeParse({ fullName, username, email, password, confirmPassword })
    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors
      setErrors(fieldErrors)
      return
    }
    if (usernameAvailable === false) {
      toast.error('Please choose a different username.')
      return
    }
    setSubmitting(true)
    const formData = new FormData()
    formData.set('fullName', fullName)
    formData.set('username', username)
    formData.set('email', email)
    formData.set('password', password)
    formData.set('confirmPassword', confirmPassword)
    const result = await signup(formData)
    setSubmitting(false)
    if (result.error) {
      if (result.fieldErrors) setErrors(result.fieldErrors)
      toast.error(result.error)
    } else if (result.success) {
      setSuccessEmail(result.email || email)
      toast.success('Account created! Check your email to verify.')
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

  if (authLoading) return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#0B0D14]">
      <Loader2 className="h-8 w-8 animate-spin text-[#333EA9]" />
    </div>
  )

  if (user) return null

  if (successEmail) {
    return (
      <div className="relative flex min-h-screen items-center justify-center p-4 bg-[#F8FAFC] dark:bg-[#0B0D14]">
        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-120px] left-[-120px] h-[400px] w-[400px] rounded-full bg-blue-500/20 dark:bg-blue-500/10 blur-3xl" />
          <div className="absolute bottom-[-150px] right-[-100px] h-[450px] w-[450px] rounded-full bg-cyan-400/20 dark:bg-cyan-400/10 blur-3xl" />
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: easeOut }}
          className="relative z-10 w-full max-w-md"
        >
          <div className="overflow-hidden rounded-3xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white/70 dark:bg-[#12141E]/70 shadow-xl backdrop-blur-2xl">
            <div className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#10B981]/10"
              >
                <CheckCircle className="h-8 w-8 text-[#10B981]" />
              </motion.div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">Check your email</h2>
              <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
                We sent a verification link to{' '}
                <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">{successEmail}</span>
              </p>
              <p className="mt-4 text-sm text-[#64748B] dark:text-[#94A3B8]">
                Click the link in the email to verify your account. Then you can sign in.
              </p>
              <div className="mt-6 space-y-3">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    variant="outline"
                    className="w-full rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[#333EA9]"
                    onClick={async () => {
                      const { resendVerification } = await import('@/lib/auth/actions')
                      const r = await resendVerification(successEmail)
                      if (r.success) toast.success('Verification email resent!')
                      else toast.error(r.error || 'Failed to resend.')
                    }}
                  >
                    Resend verification email
                  </Button>
                </motion.div>
                <Link href="/auth/login" onClick={() => {}}>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button variant="shader" className="w-full rounded-xl gap-2 transition-all">
                      Go to sign in <ArrowRight className="h-4 w-4" />
                    </Button>
                  </motion.div>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B0D14] p-4">
      {/* BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Blue Glow */}
        <div className="absolute top-[-120px] left-[-120px] h-[400px] w-[400px] rounded-full bg-blue-500/20 dark:bg-blue-500/10 blur-3xl" />
        <div className="absolute bottom-[-150px] right-[-100px] h-[450px] w-[450px] rounded-full bg-cyan-400/20 dark:bg-cyan-400/10 blur-3xl" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #2563eb 1px, transparent 1px), linear-gradient(to bottom, #2563eb 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        {/* Floating lines */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 800" fill="none" xmlns="http://www.w3.org/2000/svg">
          <motion.path
            d="M0 400 Q 200 100, 500 300 T 1000 200"
            stroke="url(#blueGrad)" strokeWidth="1" fill="none" opacity="0.15"
            animate={{ d: ["M0 400 Q 200 100, 500 300 T 1000 200", "M0 450 Q 200 150, 500 350 T 1000 250", "M0 400 Q 200 100, 500 300 T 1000 200"] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.path
            d="M0 500 Q 300 600, 600 400 T 1000 500"
            stroke="url(#cyanGrad)" strokeWidth="1" fill="none" opacity="0.1"
            animate={{ d: ["M0 500 Q 300 600, 600 400 T 1000 500", "M0 550 Q 300 650, 600 450 T 1000 550", "M0 500 Q 300 600, 600 400 T 1000 500"] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />
          <defs>
            <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0" />
              <stop offset="50%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: easeOut }}
        className="relative z-10 w-full max-w-lg"
      >
        <div className="overflow-hidden rounded-3xl border border-[#2563eb]/10 dark:border-white/5 bg-white/70 dark:bg-[#12141E]/70 shadow-2xl backdrop-blur-2xl">
          <div className="p-6 md:p-8">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.15 }}
                className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/30"
              >
                <Sparkles className="h-7 w-7 text-white" />
              </motion.div>
              <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                Create your account
              </h1>
              <p className="mt-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
                Start your career journey with Beacon
              </p>
            </motion.div>

            {/* OAuth Buttons */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mt-6 flex flex-col gap-3"
            >
              <div className="grid grid-cols-2 gap-3">
                {[
                  { provider: 'google' as const, icon: <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>, label: 'Google' },
                  { provider: 'github' as const, icon: <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" /></svg>, label: 'GitHub' },
                ].map(({ provider, icon, label }, i) => (
                  <motion.button
                    key={provider}
                    whileHover={{ scale: 1.01, y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleOAuth(provider)}
                    disabled={submitting}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + i * 0.05 }}
                    className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-3 font-medium text-gray-700 dark:text-[#E2E8F0] text-sm transition-all hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-white/10 disabled:opacity-50"
                  >
                    {icon} <span>{label}</span>
                  </motion.button>
                ))}
              </div>

              {/* DIVIDER */}
              <div className="my-1 flex items-center gap-3 px-1">
                <div className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
                <span className="text-xs font-medium text-gray-400 dark:text-[#64748B] tracking-wider uppercase">or continue with</span>
                <div className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
              </div>
            </motion.div>

            {/* Form */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div>
                  <Label htmlFor="fullName" className="text-sm font-medium text-gray-700 dark:text-[#E2E8F0]">Full Name</Label>
                  <div className="relative mt-1">
                    <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-[#64748B]" />
                    <Input
                      id="fullName"
                      placeholder="John Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="h-11 w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 pl-10 pr-4 text-sm text-gray-900 dark:text-[#F1F5F9] placeholder-gray-400 dark:placeholder-[#64748B] outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-500/20"
                    />
                  </div>
                  {errors.fullName?.map((err) => (
                    <p key={err} className="mt-1 text-xs text-red-500">{err}</p>
                  ))}
                </div>

                <div>
                  <Label htmlFor="username" className="text-sm font-medium text-gray-700 dark:text-[#E2E8F0]">Username</Label>
                  <div className="relative mt-1">
                    <Input
                      id="username"
                      placeholder="your_username"
                      value={username}
                      onChange={(e) => handleUsernameChange(e.target.value)}
                      required
                      className={`h-11 w-full rounded-xl border bg-white dark:bg-white/5 pl-3.5 pr-10 text-sm text-gray-900 dark:text-[#F1F5F9] placeholder-gray-400 dark:placeholder-[#64748B] outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-500/20 ${
                        usernameAvailable === true ? 'border-green-400' : usernameAvailable === false ? 'border-red-400' : 'border-gray-200 dark:border-white/10'
                      }`}
                    />
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                      {checkingUsername && <Loader2 className="h-4 w-4 animate-spin text-gray-400" />}
                      {!checkingUsername && usernameAvailable === true && <CheckCircle className="h-4 w-4 text-green-500" />}
                      {!checkingUsername && usernameAvailable === false && <XCircle className="h-4 w-4 text-red-500" />}
                    </div>
                  </div>
                  {usernameError && <p className="mt-1 text-xs text-red-500">{usernameError}</p>}
                  {usernameAvailable === true && <p className="mt-1 text-xs text-green-600">Username available</p>}
                  {errors.username?.map((err) => (
                    <p key={err} className="mt-1 text-xs text-red-500">{err}</p>
                  ))}
                  {!username && <p className="mt-1 text-xs text-gray-400 dark:text-[#64748B]">3&ndash;20 characters, letters, numbers, and underscores</p>}
                </div>

                <div>
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-[#E2E8F0]">Email</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-[#64748B]" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-11 w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 pl-10 pr-4 text-sm text-gray-900 dark:text-[#F1F5F9] placeholder-gray-400 dark:placeholder-[#64748B] outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-500/20"
                    />
                  </div>
                  {errors.email?.map((err) => (
                    <p key={err} className="mt-1 text-xs text-red-500">{err}</p>
                  ))}
                </div>

                <div>
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-[#E2E8F0]">Password</Label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-[#64748B]" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="At least 12 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-11 w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 pl-10 pr-10 text-sm text-gray-900 dark:text-[#F1F5F9] placeholder-gray-400 dark:placeholder-[#64748B] outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-[#E2E8F0]"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <PasswordStrength password={password} />
                  {errors.password?.map((err) => (
                    <p key={err} className="mt-1 text-xs text-red-500">{err}</p>
                  ))}
                </div>

                <div>
                  <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700 dark:text-[#E2E8F0]">Confirm Password</Label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-[#64748B]" />
                    <Input
                      id="confirmPassword"
                      type={showConfirm ? 'text' : 'password'}
                      placeholder="Repeat your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className={`h-11 w-full rounded-xl border bg-white dark:bg-white/5 pl-10 pr-10 text-sm text-gray-900 dark:text-[#F1F5F9] placeholder-gray-400 dark:placeholder-[#64748B] outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-500/20 ${
                        passwordMatch === true ? 'border-green-400' : confirmPassword && passwordMatch === false ? 'border-red-400' : 'border-gray-200 dark:border-white/10'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-[#E2E8F0]"
                      tabIndex={-1}
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirmPassword && passwordMatch === false && (
                    <p className="mt-1 text-xs text-red-500">Passwords do not match</p>
                  )}
                  {passwordMatch === true && (
                    <p className="mt-1 text-xs text-green-600">Passwords match</p>
                  )}
                </div>

                <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="pt-1">
                  <Button
                    type="submit"
                    variant="shader"
                    className="w-full h-12 rounded-xl font-semibold text-base shadow-lg hover:shadow-xl hover:shadow-blue-500/25 transition-all"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <span className="flex items-center gap-2">
                        Create Account <ArrowRight className="h-4 w-4" />
                      </span>
                    )}
                  </Button>
                </motion.div>
              </form>
            </motion.div>

            {/* Bottom link */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-6 text-center text-sm text-gray-500 dark:text-[#64748B]"
            >
              Already have an account?{' '}
              <Link href="/auth/login" className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                Sign in <ArrowRight className="inline h-3 w-3" />
              </Link>
            </motion.p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
