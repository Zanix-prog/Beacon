'use client'

import { getPasswordStrength } from '@/lib/auth/schemas'

interface PasswordStrengthProps {
  password: string
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  if (!password) return null

  const { score, label, color } = getPasswordStrength(password)

  return (
    <div className="space-y-1.5">
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
        <div
          className="rounded-full transition-all duration-300"
          style={{ width: `${score}%`, backgroundColor: color }}
        />
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs" style={{ color }}>
          {label}
        </p>
        <p className="text-[10px] text-[#475569]">
          {password.length < 12 ? `${password.length}/12 min chars` : 'Minimum met'}
        </p>
      </div>
    </div>
  )
}
