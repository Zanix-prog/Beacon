'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

interface RevealTextProps {
  children: string
  className?: string
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span'
  delay?: number
  stagger?: number
  wordDelay?: number
  once?: boolean
}

export function RevealText({
  children,
  className = '',
  as: Tag = 'h2',
  delay = 0,
  stagger = 0.03,
  wordDelay = 0,
  once = true,
}: RevealTextProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once, margin: '-80px' })

  const words = children.split(' ')

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: delay + wordDelay,
        staggerChildren: stagger,
      },
    },
  }

  const easeOut = [0.25, 0.1, 0.25, 1] as const

  const wordAnim = {
    hidden: { opacity: 0, y: 30, rotateX: -20 },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: {
        duration: 0.5,
        ease: easeOut,
      },
    },
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={container}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
    >
      <Tag className="inline">
        {words.map((word, i) => (
          <span key={i} className="inline-block">
            <motion.span
              variants={wordAnim}
              className="inline-block"
              style={{ perspective: '800px' }}
            >
              {word}
            </motion.span>
            {i < words.length - 1 && '\u00A0'}
          </span>
        ))}
      </Tag>
    </motion.div>
  )
}
