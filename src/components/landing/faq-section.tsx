"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown } from "lucide-react"
import { ScrollReveal } from "@/components/animations/scroll-reveal"
import { RevealText } from "@/components/animations/reveal-text"

const faqs = [
  {
    q: "How does Beacon create personalized roadmaps?",
    a: "Beacon analyzes your skills, interests, education, and goals to generate a customized career roadmap. Our engine identifies skill gaps and creates a step-by-step learning path tailored to your target role with curated resources for each milestone.",
  },
  {
    q: "Is Beacon really free for students?",
    a: "Yes! Beacon is completely free for students. We believe career guidance should be accessible to everyone, not just those who can afford it. No hidden fees, no credit card required, no time limits.",
  },
  {
    q: "How is Beacon different from other career platforms?",
    a: "Beacon is a Career Operating System, not just another job board or course platform. We combine personalized roadmaps, skill gap analysis, resume intelligence, interview coaching, and future simulation into one integrated experience that adapts to you.",
  },
  {
    q: "How does the Future Simulator work?",
    a: "You enter your education, skills, and interests. Beacon's engine generates multiple possible career futures with detailed timelines, salary estimates, skill requirements, and growth projections for each path based on real market data.",
  },
  {
    q: "How long does it take to see results?",
    a: "Most users get their personalized career profile and first roadmap within 5 minutes of signing up. The onboarding process is designed to deliver immediate value and clarity about your direction.",
  },
  {
    q: "Can I change my career path later?",
    a: "Yes! Your roadmap adapts as you progress. You can switch paths, update goals, and the system will regenerate your recommendations based on your new direction. Nothing is locked in.",
  },
]

function AccordionItem({
  question,
  answer,
  defaultOpen = false,
}: {
  question: string
  answer: string
  defaultOpen?: boolean
}) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen)

  return (
    <div className="border-b border-[rgba(15,23,42,0.06)] last:border-b-0 dark:border-[rgba(255,255,255,0.06)]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between py-5 text-left transition-colors hover:text-[#333EA9] dark:hover:text-[#4A56C9]"
      >
        <span className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
          {question}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]"
        >
          <ChevronDown className="h-3.5 w-3.5 text-[#64748B] dark:text-[#94A3B8]" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: 0.25,
              ease: [0.25, 0.1, 0.25, 1],
            }}
            className="overflow-hidden"
          >
            <div className="pb-5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function FAQSection() {
  return (
    <section id="faq" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="mx-auto max-w-2xl text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#333EA9]/20 bg-[#333EA9]/5 px-4 py-1.5 text-sm font-medium text-[#333EA9] dark:border-[#333EA9]/30 dark:bg-[#333EA9]/10 mb-6">
            Got Questions?
          </div>
          <RevealText
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
            stagger={0.04}
          >
            Frequently asked questions.
          </RevealText>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={0.2} className="mx-auto max-w-2xl">
          <div className="divide-y divide-[rgba(15,23,42,0.06)] rounded-2xl border border-[rgba(15,23,42,0.06)] bg-white px-6 dark:divide-[rgba(255,255,255,0.06)] dark:border-[rgba(255,255,255,0.06)] dark:bg-[#12141E]">
            {faqs.map((faq, i) => (
              <motion.div
                key={faq.q}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <AccordionItem question={faq.q} answer={faq.a} />
              </motion.div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
