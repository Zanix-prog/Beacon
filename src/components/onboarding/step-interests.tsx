'use client'

import { useOnboardingStore } from '@/stores'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CAREER_PATHS } from '@/lib/constants'

interface StepInterestsProps {
  onNext: () => void
  onBack: () => void
  onSkip: () => void
}

const interestOptions = Array.from(
  new Set(CAREER_PATHS.flatMap((path) => [path.category, ...path.skills_required]))
).sort()

export default function StepInterests({ onNext, onBack, onSkip }: StepInterestsProps) {
  const { data, updateData } = useOnboardingStore()

  const toggleInterest = (interest: string) => {
    const current = data.interests
    if (current.includes(interest)) {
      updateData({ interests: current.filter((i) => i !== interest) })
    } else {
      updateData({ interests: [...current, interest] })
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Interests</h2>
        <p className="mt-1 text-muted-foreground">
          Select the areas that excite you most
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {interestOptions.map((interest) => {
          const isSelected = data.interests.includes(interest)
          return (
            <button
              key={interest}
              type="button"
              onClick={() => toggleInterest(interest)}
              className={`rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-all ${
                isSelected
                  ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary'
                  : 'border-border bg-card hover:border-muted-foreground/30 hover:bg-muted/50'
              }`}
            >
              {interest}
              {isSelected && (
                <span className="ml-2 text-primary">✓</span>
              )}
            </button>
          )
        })}
      </div>

      {data.interests.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {data.interests.map((interest) => (
            <Badge key={interest} variant="secondary">
              {interest}
            </Badge>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onSkip}>
            Skip
          </Button>
          <Button onClick={onNext} variant="shader">
            Continue
          </Button>
        </div>
      </div>
    </div>
  )
}
