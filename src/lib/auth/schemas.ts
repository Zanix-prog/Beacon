import { z } from 'zod'

const reservedUsernames = ['admin', 'administrator', 'support', 'root', 'system', 'beacon', 'supabase', 'null', 'undefined', 'api', 'dashboard', 'login', 'signup', 'auth', 'settings', 'profile']

export const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(20, 'Username must be at most 20 characters')
  .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')
  .refine((val) => !reservedUsernames.includes(val.toLowerCase()), 'This username is reserved')

export const emailSchema = z
  .string()
  .email('Please enter a valid email address')
  .min(1, 'Email is required')
  .refine((val) => {
    const parts = val.split('@')
    if (parts.length !== 2) return false
    const domain = parts[1]
    return domain.includes('.') && domain.length > 3
  }, 'Please enter a complete email address (e.g., user@example.com)')

export const passwordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[0-9]/, 'Password must contain a number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain a special character')

export const signupSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100, 'Full name is too long'),
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
})

export type SignupInput = z.infer<typeof signupSchema>
export type LoginInput = z.infer<typeof loginSchema>

export function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0
  if (password.length >= 12) score += 25
  else if (password.length >= 8) score += 15
  if (/[A-Z]/.test(password)) score += 20
  if (/[a-z]/.test(password)) score += 10
  if (/[0-9]/.test(password)) score += 20
  if (/[^A-Za-z0-9]/.test(password)) score += 25

  if (score < 30) return { score, label: 'Weak', color: '#EF4444' }
  if (score < 50) return { score, label: 'Fair', color: '#F59E0B' }
  if (score < 75) return { score, label: 'Strong', color: '#10B981' }
  return { score: Math.min(score, 100), label: 'Excellent', color: '#059669' }
}
