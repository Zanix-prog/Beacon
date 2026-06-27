'use client'

import { useState } from 'react'
import { useOnboardingStore } from '@/stores'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { COUNTRIES, EDUCATION_LEVELS } from '@/lib/constants'

interface StepBackgroundProps {
  onNext: () => void
  onBack: () => void
}

export default function StepBackground({ onNext, onBack }: StepBackgroundProps) {
  const { data, updateData } = useOnboardingStore()
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!data.age || Number(data.age) < 1 || Number(data.age) > 120) {
      newErrors.age = 'Please enter a valid age'
    }
    if (!data.country) newErrors.country = 'Please select your country'
    if (!data.education) newErrors.education = 'Please select your education level'
    if (!data.degree.trim()) newErrors.degree = 'Please enter your degree'
    if (!data.current_role.trim()) newErrors.current_role = 'Please enter your current role'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validate()) onNext()
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Background</h2>
        <p className="mt-1 text-muted-foreground">
          Tell us about your education and current role
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="age">Age</Label>
        <Input
          id="age"
          type="number"
          placeholder="25"
          min={1}
          max={120}
          value={data.age}
          onChange={(e) => updateData({ age: e.target.value })}
          aria-invalid={errors.age ? 'true' : undefined}
        />
        {errors.age && <p className="text-sm text-destructive">{errors.age}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="country">Country</Label>
        <Select
          value={data.country}
          onValueChange={(value) => updateData({ country: value ?? '' })}
        >
          <SelectTrigger id="country" className="w-full">
            <SelectValue placeholder="Select your country" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((country) => (
              <SelectItem key={country} value={country}>
                {country}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.country && <p className="text-sm text-destructive">{errors.country}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="education">Education level</Label>
        <Select
          value={data.education}
          onValueChange={(value) => updateData({ education: value ?? '' })}
        >
          <SelectTrigger id="education" className="w-full">
            <SelectValue placeholder="Select your education level" />
          </SelectTrigger>
          <SelectContent>
            {EDUCATION_LEVELS.map((level) => (
              <SelectItem key={level} value={level}>
                {level}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.education && <p className="text-sm text-destructive">{errors.education}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="degree">Degree / Field of study</Label>
        <Input
          id="degree"
          type="text"
          placeholder="e.g. Computer Science"
          value={data.degree}
          onChange={(e) => updateData({ degree: e.target.value })}
          aria-invalid={errors.degree ? 'true' : undefined}
        />
        {errors.degree && <p className="text-sm text-destructive">{errors.degree}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="current_role">Current role</Label>
        <Input
          id="current_role"
          type="text"
          placeholder="e.g. Junior Developer"
          value={data.current_role}
          onChange={(e) => updateData({ current_role: e.target.value })}
          aria-invalid={errors.current_role ? 'true' : undefined}
        />
        {errors.current_role && <p className="text-sm text-destructive">{errors.current_role}</p>}
      </div>

      <div className="flex items-center justify-between pt-2">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button onClick={handleNext} variant="shader">
          Continue
        </Button>
      </div>
    </div>
  )
}
