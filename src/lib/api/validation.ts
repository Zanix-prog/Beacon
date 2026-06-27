import { z } from 'zod'

export const loginApiSchema = z.object({
  email: z.string().email('Invalid email').min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
})

export const signupApiSchema = z.object({
  email: z.string().email('Invalid email').min(1, 'Email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20).regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, underscores only').optional(),
})

export const bugReportSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().min(1, 'Description is required').max(5000),
  severity: z.enum(['low', 'medium', 'high', 'critical']).optional().default('low'),
})

const academicStreamSchema = z.enum(['science_pcm', 'science_pcb', 'science_pcmb', 'commerce', 'arts_humanities', 'not_decided']).nullable().optional()
const goalIntentSchema = z.enum(['high_salary', 'government_job', 'coding_career', 'creative_career', 'help_people', 'job_security', 'start_business', 'not_sure']).nullable().optional()

export const recommendInputSchema = z.object({
  stream: academicStreamSchema,
  interests: z.array(z.string()).default([]),
  skills: z.array(z.string()).optional(),
  goal: goalIntentSchema,
  confused: z.boolean().optional().default(false),
  education: z.object({
    stage: z.enum(['school', 'diploma', 'ug', 'pg', 'phd']),
    year: z.number().int().min(1).max(12),
    stream: z.enum(['science_pcm', 'science_pcb', 'science_pcmb', 'commerce', 'arts_humanities', 'not_decided']),
    goal: goalIntentSchema,
    experienceLevel: z.enum(['none', 'beginner', 'intermediate', 'advanced']),
  }).nullable().optional(),
})

export const recommendRequestSchema = z.object({
  mode: z.enum(['recommend', 'discovery', 'questions', 'roadmap']),
  input: recommendInputSchema.optional(),
  answers: z.record(z.string(), z.string()).optional(),
  options: z.object({
    topCareers: z.number().int().min(1).max(20).optional(),
    includeRoadmap: z.boolean().optional(),
  }).optional(),
  careerId: z.string().optional(),
  count: z.number().int().min(1).max(10).optional(),
})

export const resumeGroqSchema = z.object({
  imageData: z.string().min(1, 'Image data is required'),
  fileName: z.string().min(1, 'File name is required'),
})

export const resumeSettingsSchema = z.object({
  apiKey: z.string().min(10, 'API key must be at least 10 characters'),
})

export const adminActionSchema = z.object({
  type: z.enum(['suspend', 'unsuspend', 'delete', 'update_bug_status', 'update_bug_severity', 'assign_bug', 'update_content', 'users', 'metrics', 'events', 'user-timeline']),
  userId: z.string().optional(),
  bugId: z.string().optional(),
  status: z.enum(['open', 'investigating', 'in_progress', 'fixed', 'closed']).optional(),
  severity: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  assignedTo: z.string().optional(),
  content: z.string().optional(),
})

export const bookmarkSchema = z.object({
  careerId: z.string().min(1),
  notes: z.string().max(500).optional(),
})

export const skillsSchema = z.object({
  skills: z.array(z.string()).min(1, 'At least one skill is required'),
})

export function validateJson<T>(json: unknown, schema: z.ZodSchema<T>): { data: T; error: null } | { data: null; error: Response } {
  const result = schema.safeParse(json)
  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors
    return {
      data: null,
      error: new Response(
        JSON.stringify({ error: 'Validation failed', fieldErrors }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      ),
    }
  }
  return { data: result.data as T, error: null }
}
