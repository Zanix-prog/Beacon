'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Sparkles } from 'lucide-react'

interface StepWelcomeProps {
  onNext: () => void
}

export default function StepWelcome({ onNext }: StepWelcomeProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
        <Sparkles className="size-8 text-primary" />
      </div>

      <h1 className="mb-3 text-3xl font-bold tracking-tight">
        Welcome to Beacon
      </h1>

      <p className="mb-8 max-w-md text-muted-foreground">
        Let us build your personalized career profile. This will help us tailor
        recommendations, roadmaps, and opportunities specifically for you.
      </p>

      <Card className="mb-8 w-full max-w-sm bg-muted/50">
        <CardContent className="space-y-4 py-6 text-left text-sm">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
              1
            </span>
            <div>
              <p className="font-medium">Tell us about yourself</p>
              <p className="text-muted-foreground">Your background, skills, and interests</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
              2
            </span>
            <div>
              <p className="font-medium">Define your goals</p>
              <p className="text-muted-foreground">Target salary, industries, and work preferences</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
              3
            </span>
            <div>
              <p className="font-medium">Get your personalized profile</p>
              <p className="text-muted-foreground">Review and complete your career profile</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button
        size="lg"
        onClick={onNext}
        variant="shader"
        className="px-8"
      >
        Get Started
      </Button>
    </div>
  )
}
