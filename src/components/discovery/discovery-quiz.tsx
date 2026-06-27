'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { DiscoveryQuestion } from '@/lib/recommendation'
import { ArrowRight, ArrowLeft, Sparkles } from 'lucide-react'

interface DiscoveryQuizProps {
  questions: DiscoveryQuestion[]
  onComplete: (answers: Record<string, string>) => void
  onBack: () => void
}

export function DiscoveryQuiz({ questions, onComplete, onBack }: DiscoveryQuizProps) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [direction, setDirection] = useState(0)

  const currentQuestion = questions[step]
  const isLast = step === questions.length - 1

  const handleAnswer = (value: string) => {
    const newAnswers = { ...answers, [currentQuestion.id]: value }
    setAnswers(newAnswers)
    setDirection(1)

    if (isLast) {
      // Small delay for animation then complete
      setTimeout(() => onComplete(newAnswers), 300)
    } else {
      setTimeout(() => setStep(step + 1), 200)
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setDirection(-1)
      setTimeout(() => setStep(step - 1), 200)
    } else {
      onBack()
    }
  }

  if (!currentQuestion) return null

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center gap-2">
        {questions.map((q, i) => (
          <div
            key={q.id}
            className={`h-1.5 flex-1 rounded-full transition-all ${
              i <= step ? 'bg-[#333EA9]' : 'bg-[#E2E8F0] dark:bg-[#1E2235]'
            }`}
          />
        ))}
      </div>

      <button onClick={handleBack} className="flex items-center gap-1 text-xs text-[#64748B] hover:text-[#333EA9]">
        <ArrowLeft className="h-3 w-3" />
        {step === 0 ? 'Start over' : 'Previous question'}
      </button>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          initial={{ opacity: 0, x: direction > 0 ? 40 : -40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction > 0 ? -40 : 40 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-[#333EA9]">
            <Sparkles className="h-3 w-3" />
            Question {step + 1} of {questions.length}
          </div>

          <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
            {currentQuestion.question}
          </h3>

          <div className="space-y-2">
            {currentQuestion.options.map(opt => (
              <motion.button
                key={opt.value}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleAnswer(opt.value)}
                className="w-full rounded-xl border border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.08)] bg-white p-4 text-left text-sm font-medium text-[#0F172A] transition-all hover:border-[#333EA9]/30 hover:shadow-sm dark:bg-[#12141E] dark:text-[#F1F5F9]"
              >
                <span className="flex items-center justify-between">
                  {opt.label}
                  <ArrowRight className={`h-4 w-4 text-[#64748B] transition-opacity ${answers[currentQuestion.id] === opt.value ? 'opacity-100 text-[#333EA9]' : 'opacity-0'}`} />
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
