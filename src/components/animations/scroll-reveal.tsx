'use client'

import { useRef, type ReactNode } from 'react'
import { motion, useInView } from 'framer-motion'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
  delay?: number
  duration?: number
  distance?: number
  once?: boolean
  margin?: string
  stagger?: number
  as?: 'div' | 'section' | 'span'
}

const directionMap = {
  up: { y: 40 },
  down: { y: -40 },
  left: { x: 40 },
  right: { x: -40 },
  none: {},
}

export function ScrollReveal({
  children,
  className = '',
  direction = 'up',
  delay = 0,
  duration = 0.6,
  distance = 40,
  once = true,
  margin = '-60px' as const,
  stagger = 0,
  as: Tag = 'div',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once, margin: margin as any })

  const hidden = {
    opacity: 0,
    ...directionMap[direction],
    ...(direction !== 'none' && { [direction === 'up' || direction === 'down' ? 'y' : 'x']: distance }),
  }

  const easeOut = [0.25, 0.1, 0.25, 1] as const

  const visible = {
    opacity: 1,
    x: 0,
    y: 0,
    transition: {
      duration,
      delay,
      ease: easeOut,
      ...(stagger > 0 && { staggerChildren: stagger }),
    },
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={hidden}
      animate={isInView ? visible : hidden}
    >
      {children}
    </motion.div>
  )
}

export function FadeIn({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <ScrollReveal direction="none" delay={delay} className={className}>
      {children}
    </ScrollReveal>
  )
}
