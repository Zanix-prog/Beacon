import { create } from 'zustand'
import type { User } from '@/types'
import type { Profile, DashboardData } from '@/types'

interface AppState {
  user: User | null
  profile: Profile | null
  dashboard: DashboardData | null
  isLoading: boolean
  isDarkMode: boolean
  setUser: (user: User | null) => void
  setProfile: (profile: Profile | null) => void
  setDashboard: (data: DashboardData | null) => void
  setLoading: (loading: boolean) => void
  toggleDarkMode: () => void
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  profile: null,
  dashboard: null,
  isLoading: true,
  isDarkMode: false,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setDashboard: (data) => set({ dashboard: data }),
  setLoading: (isLoading) => set({ isLoading }),
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
}))

interface SimulatorState {
  education: string
  skills: string[]
  interests: string[]
  isGenerating: boolean
  results: any
  setEducation: (val: string) => void
  setSkills: (skills: string[]) => void
  setInterests: (interests: string[]) => void
  setGenerating: (val: boolean) => void
  setResults: (results: any) => void
}

export const useSimulatorStore = create<SimulatorState>((set) => ({
  education: '',
  skills: [],
  interests: [],
  isGenerating: false,
  results: null,
  setEducation: (education) => set({ education }),
  setSkills: (skills) => set({ skills }),
  setInterests: (interests) => set({ interests }),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setResults: (results) => set({ results }),
}))

interface OnboardingState {
  step: number
  data: {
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
  setStep: (step: number) => void
  updateData: (data: Partial<OnboardingState['data']>) => void
  reset: () => void
}

const initialOnboarding = {
  age: '',
  country: '',
  education: '',
  degree: '',
  current_role: '',
  interests: [],
  skills: [],
  target_salary: '',
  preferred_industries: [],
  work_preference: 'remote',
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  step: 0,
  data: { ...initialOnboarding },
  setStep: (step) => set({ step }),
  updateData: (newData) => set((state) => ({ data: { ...state.data, ...newData } })),
  reset: () => set({ step: 0, data: { ...initialOnboarding } }),
}))
