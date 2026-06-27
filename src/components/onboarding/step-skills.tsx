'use client'

import { useState, useMemo } from 'react'
import { useOnboardingStore } from '@/stores'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SKILLS_LIST } from '@/lib/constants'
import { Search, X } from 'lucide-react'

interface StepSkillsProps {
  onNext: () => void
  onBack: () => void
  onSkip: () => void
}

export default function StepSkills({ onNext, onBack, onSkip }: StepSkillsProps) {
  const { data, updateData } = useOnboardingStore()
  const [search, setSearch] = useState('')

  const filteredSkills = useMemo(() => {
    if (!search.trim()) return SKILLS_LIST
    const q = search.toLowerCase()
    return SKILLS_LIST.filter((skill) => skill.toLowerCase().includes(q))
  }, [search])

  const toggleSkill = (skill: string) => {
    const current = data.skills
    if (current.includes(skill)) {
      updateData({ skills: current.filter((s) => s !== skill) })
    } else {
      updateData({ skills: [...current, skill] })
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Skills</h2>
        <p className="mt-1 text-muted-foreground">
          Select your current skills or search for specific ones
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {data.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {data.skills.map((skill) => (
            <Badge key={skill} variant="secondary" className="gap-1 pr-1">
              {skill}
              <button
                type="button"
                onClick={() => toggleSkill(skill)}
                className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      <ScrollArea className="h-64 rounded-lg border">
        <div className="grid grid-cols-2 gap-1 p-2 sm:grid-cols-3">
          {filteredSkills.map((skill) => {
            const isSelected = data.skills.includes(skill)
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`rounded-md px-3 py-2 text-left text-sm font-medium transition-all ${
                  isSelected
                    ? 'bg-primary/10 text-primary ring-1 ring-primary'
                    : 'hover:bg-muted'
                }`}
              >
                {skill}
              </button>
            )
          })}
        </div>
      </ScrollArea>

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
