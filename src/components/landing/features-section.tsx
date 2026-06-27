"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  Sparkles,
  Layers,
  BarChart3,
  FileText,
  Mic,
  Globe,
} from "lucide-react"
import { ScrollReveal } from "@/components/animations/scroll-reveal"
import { RevealText } from "@/components/animations/reveal-text"

const features = [
  {
    icon: Sparkles,
    title: "Career Discovery",
    desc: "Discover careers that match your skills, interests, and goals with intelligent matching.",
    gradient: "from-[#333EA9] to-[#4A56C9]",
  },
  {
    icon: Layers,
    title: "Personalized Roadmaps",
    desc: "Step-by-step learning paths tailored to your target role, timeline, and learning style.",
    gradient: "from-[#00B4D8] to-[#0090B0]",
  },
  {
    icon: BarChart3,
    title: "Skill Gap Analysis",
    desc: "See exactly what skills you need and how to acquire them efficiently with curated resources.",
    gradient: "from-[#10B981] to-[#059669]",
  },
  {
    icon: FileText,
    title: "Resume Intelligence",
    desc: "Upload your resume for instant ATS analysis, keyword optimization, and actionable improvements.",
    gradient: "from-[#F59E0B] to-[#D97706]",
  },
  {
    icon: Mic,
    title: "Interview Coach",
    desc: "Practice mock interviews with structured feedback, progress tracking, and confidence building.",
    gradient: "from-[#8B5CF6] to-[#7C3AED]",
  },
  {
    icon: Globe,
    title: "Future Simulator",
    desc: "Explore career futures based on your unique profile across 114+ paths with real market data.",
    gradient: "from-[#EC4899] to-[#DB2777]",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#333EA9]/20 bg-[#333EA9]/5 px-4 py-1.5 text-sm font-medium text-[#333EA9] dark:border-[#333EA9]/30 dark:bg-[#333EA9]/10 mb-6">
            Everything You Need
          </div>
          <RevealText
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
            stagger={0.04}
          >
            Navigate your career with clarity.
          </RevealText>
          <p className="mt-4 text-lg text-[#64748B] dark:text-[#94A3B8] max-w-lg mx-auto">
            From discovery to job-ready, Beacon guides you through every step of
            your professional journey.
          </p>
        </ScrollReveal>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}

function FeatureCard({
  feature,
  index,
}: {
  feature: (typeof features)[0]
  index: number
}) {
  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 })
  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setMousePos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    })
  }

  return (
    <ScrollReveal direction="up" delay={index * 0.08} distance={30}>
      <motion.div
        onMouseMove={handleMouseMove}
        className="group relative overflow-hidden rounded-2xl border border-[rgba(15,23,42,0.06)] bg-white p-6 transition-all duration-500 hover:shadow-xl dark:border-[rgba(255,255,255,0.06)] dark:bg-[#121B30]"
        style={
          {
            "--mouse-x": mousePos.x + "%",
            "--mouse-y": mousePos.y + "%",
          } as React.CSSProperties
        }
      >
        {/* Spotlight effect */}
        <div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `radial-gradient(600px circle at ${mousePos.x}% ${mousePos.y}%, rgba(51,62,169,0.06), transparent 40%)`,
          }}
        />

        {/* Icon */}
        <div
          className={`inline-flex rounded-xl bg-gradient-to-br ${feature.gradient} p-3 text-white shadow-lg transition-transform duration-300 group-hover:scale-110`}
        >
          <feature.icon className="h-5 w-5" />
        </div>

        {/* Title */}
        <h3 className="mt-5 text-lg font-semibold text-[#0F172A] transition-colors duration-300 group-hover:text-[#333EA9] dark:text-[#F8FAFC]">
          {feature.title}
        </h3>

        {/* Description */}
        <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
          {feature.desc}
        </p>

        {/* Hover bar */}
        <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-gradient-to-r from-[#333EA9] to-[#22D3EE] transition-all duration-500 group-hover:w-full" />
      </motion.div>
    </ScrollReveal>
  )
}
