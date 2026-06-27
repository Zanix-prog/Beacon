'use client'

import { useRef, type ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  className?: string
  interactive?: boolean
  variant?: 'card' | 'stat'
}

export function GlassCard({
  children,
  className = '',
  interactive = false,
  variant = 'card',
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    cardRef.current.style.setProperty('--mouse-x', `${x}px`)
    cardRef.current.style.setProperty('--mouse-y', `${y}px`)
  }

  const variantClass = variant === 'stat' ? 'glass-stat' : 'glass-card'
  const interactiveClass = interactive ? 'glass-card--interactive' : ''

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`${variantClass} ${interactiveClass} ${className}`}
    >
      {/* Reflection edge — liquid glass top shine */}
      <div className="glass-reflect" />
      {children}
    </div>
  )
}
