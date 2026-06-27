'use client'

import { useOnboardingStore } from '@/stores'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { INDUSTRIES } from '@/lib/constants'

interface StepGoalsProps {
  onNext: () => void
  onBack: () => void
}

const workPreferences = [
  { value: 'remote', label: 'Remote', description: 'Work from anywhere' },
  { value: 'hybrid', label: 'Hybrid', description: 'Mix of remote and office' },
  { value: 'office', label: 'Office', description: 'On-site at the workplace' },
] as const

export default function StepGoals({ onNext, onBack }: StepGoalsProps) {
  const { data, updateData } = useOnboardingStore()

  const toggleIndustry = (industry: string) => {
    const current = data.preferred_industries
    if (current.includes(industry)) {
      updateData({ preferred_industries: current.filter((i) => i !== industry) })
    } else {
      updateData({ preferred_industries: [...current, industry] })
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Goals</h2>
        <p className="mt-1 text-muted-foreground">
          Define your career ambitions and preferences
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Target annual salary</Label>
          <span className="text-sm font-medium">
            ${Number(data.target_salary || 50000).toLocaleString()}
          </span>
        </div>
        <Slider
          value={[Number(data.target_salary) || 50000]}
          onValueChange={(val) => updateData({ target_salary: String(Array.isArray(val) ? val[0] : val) })}
          min={20000}
          max={250000}
          step={5000}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>$20K</span>
          <span>$250K</span>
        </div>
      </div>

      <div className="space-y-3">
        <Label>Preferred industries</Label>
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.map((industry) => {
            const isSelected = data.preferred_industries.includes(industry)
            return (
              <button
                key={industry}
                type="button"
                onClick={() => toggleIndustry(industry)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                  isSelected
                    ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary'
                    : 'border-border bg-card hover:border-muted-foreground/30 hover:bg-muted/50'
                }`}
              >
                {industry}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Work preference</Label>
        <RadioGroup
          value={data.work_preference}
          onValueChange={(value) => updateData({ work_preference: value })}
          className="grid gap-3 sm:grid-cols-3"
        >
          {workPreferences.map((wp) => (
            <Label
              key={wp.value}
              htmlFor={wp.value}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border p-4 text-center transition-all ${
                data.work_preference === wp.value
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'border-border hover:border-muted-foreground/30'
              }`}
            >
              <RadioGroupItem
                id={wp.value}
                value={wp.value}
                className="sr-only"
              />
              <span className="font-medium">{wp.label}</span>
              <span className="text-xs text-muted-foreground">
                {wp.description}
              </span>
            </Label>
          ))}
        </RadioGroup>
      </div>

      <div className="flex items-center justify-between pt-2">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button onClick={onNext} variant="shader">
          Continue
        </Button>
      </div>
    </div>
  )
}
