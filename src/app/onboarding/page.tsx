'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, useProfile } from '@/hooks/useAuth'
import { useOnboardingStore } from '@/stores'
import { Button } from '@/components/ui/button'
import { ONBOARDING_STEPS } from '@/lib/constants'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'

import StepWelcome from '@/components/onboarding/step-welcome'
import StepBackground from '@/components/onboarding/step-background'
import StepInterests from '@/components/onboarding/step-interests'
import StepSkills from '@/components/onboarding/step-skills'
import StepGoals from '@/components/onboarding/step-goals'
import StepProfile from '@/components/onboarding/step-profile'

const stepVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
  }),
}

export default function OnboardingPage() {
  const router = useRouter()
  const { user, loading: authLoading, signOut } = useAuth()
  const { step, setStep, data } = useOnboardingStore()
  const { createProfile, loading: profileLoading } = useProfile()
  const [direction, setDirection] = useState(0)

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login')
  }, [authLoading, user, router])

  if (authLoading) return null
  if (!user) return null

  const handleNext = useCallback(() => {
    setDirection(1)
    if (step < ONBOARDING_STEPS.length - 1) {
      setStep(step + 1)
    }
  }, [step, setStep])

  const handleBack = useCallback(() => {
    setDirection(-1)
    if (step > 0) {
      setStep(step - 1)
    }
  }, [step, setStep])

  const handleSkip = useCallback(() => {
    setDirection(1)
    if (step < ONBOARDING_STEPS.length - 1) {
      setStep(step + 1)
    }
  }, [step, setStep])

  const handleSubmit = async () => {
    try {
      const profile = {
        age: data.age ? Number(data.age) : null,
        country: data.country,
        education_level: data.education,
        degree: data.degree,
        current_role: data.current_role,
        interests: data.interests,
        skills: data.skills,
        target_salary: data.target_salary ? Number(data.target_salary) : null,
        preferred_industries: data.preferred_industries,
        work_preference: data.work_preference,
        onboarding_completed: true,
        career_score: 0,
      }

      const result = await createProfile(profile)
      if (result.error) {
        toast.error(result.error)
        return
      }

      toast.success('Profile created successfully!')
      router.push('/dashboard')
    } catch {
      toast.error('Something went wrong')
    }
  }

  const progress = ((step + 1) / ONBOARDING_STEPS.length) * 100

  const renderStep = () => {
    switch (step) {
      case 0:
        return <StepWelcome onNext={handleNext} />
      case 1:
        return <StepBackground onNext={handleNext} onBack={handleBack} />
      case 2:
        return <StepInterests onNext={handleNext} onBack={handleBack} onSkip={handleSkip} />
      case 3:
        return <StepSkills onNext={handleNext} onBack={handleBack} onSkip={handleSkip} />
      case 4:
        return <StepGoals onNext={handleNext} onBack={handleBack} />
      case 5:
        return <StepProfile onSubmit={handleSubmit} onBack={handleBack} />
      default:
        return null
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div className="text-xl font-bold tracking-tight">Beacon</div>
        <button
          onClick={() => {
            signOut()
            router.push('/auth/login')
          }}
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          Exit
        </button>
      </header>

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8">
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">
              Step {step + 1} of {ONBOARDING_STEPS.length}
            </span>
            <span className="text-sm text-muted-foreground">{ONBOARDING_STEPS[step].title}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex justify-between">
            {ONBOARDING_STEPS.map((s, i) => (
              <div
                key={s.title}
                className={`flex flex-col items-center gap-1 ${
                  i <= step ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <div
                  className={`flex size-6 items-center justify-center rounded-full text-xs font-medium ${
                    i <= step ? 'bg-primary text-primary-foreground' : 'bg-muted'
                  }`}
                >
                  {i + 1}
                </div>
                <span className="hidden text-xs sm:inline">{s.title}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="h-full"
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        {step > 0 && step < ONBOARDING_STEPS.length - 1 && (
          <div className="flex items-center justify-between border-t pt-6">
            <Button variant="ghost" onClick={handleBack}>
              <ChevronLeft className="mr-1 size-4" />
              Back
            </Button>
            {step === 2 || step === 3 ? (
              <Button variant="ghost" onClick={handleSkip}>
                Skip
                <ChevronRight className="ml-1 size-4" />
              </Button>
            ) : null}
          </div>
        )}

        {step === ONBOARDING_STEPS.length - 1 && (
          <div className="flex items-center justify-between border-t pt-6">
            <Button variant="ghost" onClick={handleBack}>
              <ChevronLeft className="mr-1 size-4" />
              Back
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={profileLoading}
              variant="shader"
            >
              {profileLoading ? 'Creating profile...' : 'Complete Profile'}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
