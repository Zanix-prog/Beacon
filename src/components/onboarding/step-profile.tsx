'use client'

import { useOnboardingStore } from '@/stores'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Target, GraduationCap, Briefcase, DollarSign, Globe } from 'lucide-react'

interface StepProfileProps {
  onSubmit: () => void
  onBack: () => void
}

export default function StepProfile({ onSubmit, onBack }: StepProfileProps) {
  const { data } = useOnboardingStore()

  const infoCards = [
    {
      icon: GraduationCap,
      label: 'Background',
      items: [
        { key: 'Age', value: data.age },
        { key: 'Country', value: data.country },
        { key: 'Education', value: data.education },
        { key: 'Degree', value: data.degree },
        { key: 'Current Role', value: data.current_role },
      ],
    },
    {
      icon: Globe,
      label: 'Interests',
      items: data.interests.length > 0
        ? data.interests.map((i) => ({ key: i, value: '' }))
        : [{ key: 'Not specified', value: '' }],
    },
    {
      icon: CheckCircle,
      label: 'Skills',
      items: data.skills.length > 0
        ? data.skills.map((s) => ({ key: s, value: '' }))
        : [{ key: 'Not specified', value: '' }],
    },
    {
      icon: Target,
      label: 'Goals',
      items: [
        { key: 'Target Salary', value: data.target_salary ? `$${Number(data.target_salary).toLocaleString()}` : 'Not set' },
        { key: 'Work Preference', value: data.work_preference.charAt(0).toUpperCase() + data.work_preference.slice(1) },
        { key: 'Industries', value: data.preferred_industries.join(', ') || 'Not specified' },
      ],
    },
  ]

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          <DollarSign className="size-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">Your Career Profile</h2>
        <p className="mt-1 text-muted-foreground">
          Review your profile before we save it
        </p>
      </div>

      <Card className="bg-muted/30">
        <CardContent className="flex flex-col items-center gap-2 py-6 text-center">
          <p className="text-sm text-muted-foreground">Career Score</p>
          <div className="flex size-20 items-center justify-center rounded-full bg-primary/10 ring-4 ring-primary/20">
            <span className="text-2xl font-bold text-primary">--</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Complete your profile to calculate your score
          </p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {infoCards.map((section) => {
          const Icon = section.icon
          return (
            <Card key={section.label}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-medium">
                  <Icon className="size-4 text-muted-foreground" />
                  {section.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {section.label === 'Interests' || section.label === 'Skills' ? (
                  <div className="flex flex-wrap gap-1.5">
                    {data[section.label.toLowerCase() as keyof typeof data] &&
                    (data[section.label.toLowerCase() as keyof typeof data] as string[]).length > 0 ? (
                      (data[section.label.toLowerCase() as keyof typeof data] as string[]).map((item: string) => (
                        <Badge key={item} variant="secondary">
                          {item}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">Not specified</span>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {section.items.map((item) => (
                      <div key={item.key} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{item.key}</span>
                        <span className="font-medium">{item.value || 'Not set'}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="flex items-center justify-between pt-2">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button onClick={onSubmit} variant="shader">
          Complete Profile
        </Button>
      </div>
    </div>
  )
}
