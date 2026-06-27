'use server'

import { createClient } from '@/lib/supabase/server'
import { signupSchema, loginSchema } from '@/lib/auth/schemas'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

async function getClientIP(): Promise<string> {
  const headersList = await headers()
  return headersList.get('x-forwarded-for') || headersList.get('x-real-ip') || 'unknown'
}

const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(key: string, maxAttempts = 5, windowMs = 15 * 60 * 1000): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(key)
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (entry.count >= maxAttempts) return false
  entry.count++
  return true
}

export async function signup(formData: FormData) {
  const raw = {
    fullName: formData.get('fullName') as string,
    username: formData.get('username') as string,
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  }

  const parsed = signupSchema.safeParse(raw)
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors
    return { error: 'Validation failed', fieldErrors }
  }

  const ip = await getClientIP()
  if (!checkRateLimit(`signup:${ip}`)) {
    return { error: 'Too many attempts. Please try again later.' }
  }

  const supabase = await createClient()

  const { data: existingEmail } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', parsed.data.email)
    .maybeSingle()

  if (existingEmail) {
    return { error: 'This email is already registered.', fieldErrors: { email: ['This email is already registered.'] } }
  }

  const { data: existingUsername } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', parsed.data.username)
    .maybeSingle()

  if (existingUsername) {
    return { error: 'Username is already taken.', fieldErrors: { username: ['This username is already taken.'] } }
  }

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        username: parsed.data.username,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://beaconcareer.vercel.app'}/auth/callback`,
    },
  })

  if (authError) {
    return { error: 'Something went wrong. Please try again.' }
  }

  if (authData.user) {
    const { error: profileError } = await supabase.from('profiles').insert({
      id: authData.user.id,
      email: parsed.data.email,
      full_name: parsed.data.fullName,
      username: parsed.data.username,
      created_at: new Date().toISOString(),
    })

    if (profileError) {
      console.error('Profile creation error:', profileError)
    }
  }

  return { success: true, email: parsed.data.email }
}

export async function login(formData: FormData) {
  const raw = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    rememberMe: formData.get('rememberMe') === 'true',
  }

  const parsed = loginSchema.safeParse(raw)
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors
    return { error: 'Invalid email or password.', fieldErrors }
  }

  const ip = await getClientIP()
  if (!checkRateLimit(`login:${ip}`)) {
    return { error: 'Too many attempts. Please try again later.' }
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (error) {
    if (error.message.includes('Email not confirmed')) {
      return { error: 'Please verify your email before signing in.', needsVerification: true, email: parsed.data.email }
    }
    return { error: 'Invalid email or password.' }
  }

  if (!data.user) {
    return { error: 'Something went wrong. Please try again.' }
  }

  if (!data.user.email_confirmed_at) {
    return { error: 'Please verify your email before signing in.', needsVerification: true, email: parsed.data.email }
  }

  return { success: true }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}

export async function resendVerification(email: string) {
  const ip = await getClientIP()
  if (!checkRateLimit(`verify:${ip}`, 3, 5 * 60 * 1000)) {
    return { error: 'Too many requests. Please wait 5 minutes.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://beaconcareer.vercel.app'}/auth/callback`,
    },
  })

  if (error) {
    return { error: 'Failed to resend verification email. Please try again.' }
  }

  return { success: true }
}

export async function checkUsername(username: string): Promise<{ available: boolean; error?: string }> {
  if (!username || username.length < 3) return { available: false }

  const reservedUsernames = ['admin', 'administrator', 'support', 'root', 'system', 'beacon', 'supabase', 'null', 'undefined', 'api', 'dashboard', 'login', 'signup', 'auth', 'settings', 'profile']
  if (reservedUsernames.includes(username.toLowerCase())) {
    return { available: false, error: 'This username is reserved' }
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { available: false, error: 'Letters, numbers, and underscores only' }
  }

  if (username.length < 3 || username.length > 20) {
    return { available: false, error: 'Must be 3–20 characters' }
  }

  const supabase = await createClient()
  const { data } = await supabase.from('profiles').select('id').eq('username', username).maybeSingle()

  return { available: !data, error: data ? 'Username already taken' : undefined }
}

export async function oAuthSignIn(provider: 'google' | 'github', origin?: string) {
  const supabase = await createClient()
  const redirectTo = `${origin || process.env.NEXT_PUBLIC_SITE_URL || 'https://beaconcareer.vercel.app'}/auth/callback`
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
    },
  })

  if (error) {
    const msg = error.message || ''
    if (msg.includes('not enabled')) {
      return { error: `Sign in with ${provider} is not configured in Supabase. Go to Auth → Providers → ${provider === 'google' ? 'Google' : 'GitHub'} and ensure the toggle is ON with valid Client ID/Secret.` }
    }
    return { error: msg || 'OAuth sign in failed. Try signing up with email instead.' }
  }

  if (data.url) {
    return { url: data.url }
  }

  return { error: 'Failed to start OAuth sign in.' }
}
