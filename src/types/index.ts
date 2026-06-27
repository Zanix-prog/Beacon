export interface User {
  id: string
  email: string
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  user_id: string
  full_name: string
  age: number | null
  country: string
  education_level: string
  degree: string
  current_role: string
  interests: string[]
  skills: string[]
  target_salary: number | null
  preferred_industries: string[]
  work_preference: 'remote' | 'hybrid' | 'office'
  career_score: number
  onboarding_completed: boolean
  created_at: string
  updated_at: string
}

export interface CareerPath {
  id: string
  title: string
  description: string
  category: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimated_months: number
  salary_min: number
  salary_max: number
  demand_level: 'low' | 'medium' | 'high' | 'very_high'
  skills_required: string[]
  created_at: string
}

export interface Roadmap {
  id: string
  user_id: string
  career_path_id: string
  title: string
  progress: number
  status: 'active' | 'completed' | 'paused' | 'not_started'
  started_at: string
  completed_at: string | null
  created_at: string
  stages: RoadmapStage[]
  career_path?: CareerPath
}

export interface RoadmapStage {
  id: string
  roadmap_id: string
  title: string
  description: string
  order: number
  is_completed: boolean
  resources: Resource[]
  created_at: string
}

export interface Resource {
  id: string
  title: string
  url: string
  type: 'video' | 'article' | 'course' | 'project' | 'book'
  platform: string
  duration_minutes: number
  is_free: boolean
  created_at: string
}

export interface SimulationPath {
  id: string
  title: string
  description: string
  timeline_months: number
  salary_min: number
  salary_max: number
  demand_level: string
  difficulty: string
  skills_needed: string[]
  growth_potential: number
  risk_score: number
  market_demand: string
}

export interface SimulationResult {
  paths: SimulationPath[]
  created_at: string
}

export interface SkillGap {
  skill: string
  current_level: number
  required_level: number
  category: string
}

export interface SkillAnalysis {
  strengths: string[]
  weaknesses: string[]
  missing: SkillGap[]
  score: number
}

export interface ResumeScore {
  overall: number
  ats_score: number
  formatting: number
  keywords: number
  sections: string[]
  missing_sections: string[]
  suggestions: string[]
  parsed_data: {
    skills: string[]
    experience: string[]
    education: string[]
  }
}

export interface Interview {
  id: string
  user_id: string
  type: 'technical' | 'behavioral' | 'general'
  role: string
  questions: InterviewQuestion[]
  score: number
  completed_at: string
  created_at: string
}

export interface InterviewQuestion {
  question: string
  answer: string
  feedback: string
  score: number
  type: 'technical' | 'behavioral' | 'follow_up'
}

export interface Goal {
  id: string
  user_id: string
  title: string
  description: string
  progress: number
  deadline: string | null
  status: 'active' | 'completed' | 'cancelled'
  category: string
  created_at: string
  updated_at: string
}

export interface Opportunity {
  id: string
  title: string
  description: string
  type: 'internship' | 'job' | 'scholarship' | 'fellowship' | 'competition'
  company: string
  location: string
  is_remote: boolean
  salary_min: number | null
  salary_max: number | null
  industry: string
  deadline: string | null
  url: string
  is_bookmarked: boolean
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: 'achievement' | 'milestone' | 'reminder' | 'goal' | 'system'
  is_read: boolean
  created_at: string
}

export interface Achievement {
  id: string
  user_id: string
  title: string
  description: string
  icon: string
  unlocked_at: string
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  requirement: string
}

export interface Subscription {
  id: string
  user_id: string
  plan: 'free' | 'premium' | 'enterprise'
  status: 'active' | 'cancelled' | 'expired'
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  current_period_start: string
  current_period_end: string
  created_at: string
}

export interface Mentor {
  id: string
  name: string
  title: string
  company: string
  bio: string
  expertise: string[]
  rating: number
  review_count: number
  hourly_rate: number
  available: boolean
  image_url: string
  created_at: string
}

export interface OnboardingData {
  age: string
  country: string
  education: string
  degree: string
  current_role: string
  interests: string[]
  skills: string[]
  target_salary: string
  preferred_industries: string[]
  work_preference: string
}

export interface DashboardData {
  career_score: number
  current_goal: string
  weekly_tasks: number
  completed_tasks: number
  recommended_skills: string[]
  learning_streak: number
  upcoming_milestones: string[]
  resume_score: number
  interview_readiness: number
  roadmap_progress: number
}
