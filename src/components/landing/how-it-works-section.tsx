"use client"

import * as React from "react"
import { motion, useInView } from "framer-motion"
import { ArrowRight, UserPlus, Compass, Map, TrendingUp } from "lucide-react"
import { ScrollReveal } from "@/components/animations/scroll-reveal"
import { RevealText } from "@/components/animations/reveal-text"

const steps = [
  {
    step: "01",
    title: "Create Your Profile",
    desc: "Tell us about your education, skills, and interests in under 2 minutes. The more you share, the better your matches.",
    icon: UserPlus,
    color: "#333EA9",
  },
  {
    step: "02",
    title: "Discover Your Paths",
    desc: "Get matched to career paths that fit your unique profile from 114+ options with real market data and salary insights.",
    icon: Compass,
    color: "#00B4D8",
  },
  {
    step: "03",
    title: "Follow Your Roadmap",
    desc: "Receive a personalized step-by-step plan with curated resources for every skill you need to build, in order.",
    icon: Map,
    color: "#10B981",
  },
  {
    step: "04",
    title: "Track & Grow",
    desc: "Build skills, analyze your resume, practice interviews, and monitor your career score as you progress.",
    icon: TrendingUp,
    color: "#F59E0B",
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="mx-auto max-w-2xl text-center mb-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#333EA9]/20 bg-[#333EA9]/5 px-4 py-1.5 text-sm font-medium text-[#333EA9] dark:border-[#333EA9]/30 dark:bg-[#333EA9]/10 mb-6">
            Simple Process
          </div>
          <RevealText
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
            stagger={0.04}
          >
            From lost to launch in four steps.
          </RevealText>
        </ScrollReveal>

        <div className="relative grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Connector line */}
          <div className="absolute top-20 left-[calc(12.5%+1.5rem)] right-[calc(12.5%+1.5rem)] h-px hidden lg:block">
            <div className="h-full w-full bg-gradient-to-r from-[#333EA9] via-[#00B4D8] via-[#10B981] to-[#F59E0B] opacity-30" />
          </div>

          {steps.map((step, index) => (
            <StepCard key={step.step} step={step} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}

function StepCard({
  step,
  index,
}: {
  step: (typeof steps)[0]
  index: number
}) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-60px" })

  return (
    <ScrollReveal direction="up" delay={index * 0.15} distance={40}>
      <motion.div
        ref={ref}
        className="relative flex flex-col items-center text-center lg:items-start lg:text-left"
      >
        {/* Step number */}
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-bold text-white shadow-lg mb-6"
          style={{ backgroundColor: step.color }}
        >
          <step.icon className="h-6 w-6" />
        </div>

        <div className="flex items-center gap-3 mb-3">
          <span
            className="text-sm font-bold tracking-widest uppercase"
            style={{ color: step.color }}
          >
            Step {step.step}
          </span>
        </div>

        <h3 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
          {step.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8] max-w-xs">
          {step.desc}
        </p>
      </motion.div>
    </ScrollReveal>
  )
}
