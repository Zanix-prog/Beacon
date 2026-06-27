"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Sparkles, Compass, Map, BarChart3, GraduationCap, InfinityIcon, Zap } from "lucide-react"
import { motion, useInView, useScroll, useTransform } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ScrollReveal, FadeIn } from "@/components/animations/scroll-reveal"
import { RevealText } from "@/components/animations/reveal-text"

const easeOut = [0.25, 0.1, 0.25, 1] as [number, number, number, number]

/* ─── Decorative SVG Elements ─── */

function CompassSVG({ className }: { className?: string }) {
  const svgRef = React.useRef<SVGSVGElement>(null)
  const isInView = useInView(svgRef, { once: true, margin: "-100px" })

  const paths = [
    // Outer ring
    "M 80 12 A 68 68 0 1 1 79.99 12",
    // Inner ring
    "M 80 24 A 56 56 0 1 1 79.99 24",
    // N - S line
    "M 80 8 L 80 152",
    // E - W line
    "M 8 80 L 152 80",
    // NE - SW diagonal
    "M 29.08 29.08 L 130.92 130.92",
    // NW - SE diagonal
    "M 130.92 29.08 L 29.08 130.92",
    // N arrow
    "M 80 8 L 74 22 L 80 18 L 86 22 Z",
    // Center circle
    "M 80 74 A 6 6 0 1 1 79.99 74",
  ]

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 160 160"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.6 } : {}}
          transition={{ duration: 2, delay: i * 0.15, ease: "easeInOut" }}
          className="text-[#333EA9]/40 dark:text-[#94A3B8]/40"
        />
      ))}
      <motion.circle
        cx="80"
        cy="80"
        r="76"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={isInView ? { pathLength: 1, opacity: 0.25 } : {}}
        transition={{ duration: 1.5, delay: paths.length * 0.15 + 0.3, ease: "easeInOut" }}
        className="text-[#333EA9]/20 dark:text-[#94A3B8]/20"
        strokeWidth="0.5"
      />
    </svg>
  )
}

function ConnectorPath({ className }: { className?: string }) {
  const ref = React.useRef<SVGSVGElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <svg
      ref={ref}
      viewBox="0 0 800 60"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <motion.path
        d="M 50 30 C 180 2, 220 58, 300 30 C 380 2, 420 58, 500 30 C 580 2, 620 58, 700 30"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={isInView ? { pathLength: 1, opacity: 0.5 } : {}}
        transition={{ duration: 2.5, ease: "easeInOut" }}
        className="text-[#333EA9]/30 dark:text-[#94A3B8]/30"
        strokeDasharray="4 6"
      />
      {/* Gradient glow under the line */}
      <motion.path
        d="M 50 30 C 180 2, 220 58, 300 30 C 380 2, 420 58, 500 30 C 580 2, 620 58, 700 30"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
        transition={{ duration: 2.5, ease: "easeInOut" }}
        className="text-[#333EA9]/60 dark:text-[#22D3EE]/60"
        strokeWidth="4"
        filter="url(#glow)"
      />
      {/* Dots at each step */}
      {[50, 300, 500, 700].map((x, i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={30}
          r="5"
          initial={{ scale: 0, opacity: 0 }}
          animate={isInView ? { scale: 1, opacity: 1 } : {}}
          transition={{ duration: 0.4, delay: 0.8 + i * 0.3, ease: "easeOut" }}
          className="fill-[#333EA9] dark:fill-[#22D3EE]"
        />
      ))}
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  )
}

function WaveUnderline({ className }: { className?: string }) {
  const ref = React.useRef<SVGSVGElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })

  return (
    <svg ref={ref} viewBox="0 0 400 24" className={className} fill="none">
      <motion.path
        d="M 4 12 C 40 0, 80 24, 120 12 C 160 0, 200 24, 240 12 C 280 0, 320 24, 360 12 C 380 6, 393 6, 398 10"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
        transition={{ duration: 1.8, ease: "easeInOut" }}
        className="stroke-[#333EA9]/40 dark:stroke-[#22D3EE]/50"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <motion.path
        d="M 4 16 C 40 4, 80 28, 120 16 C 160 4, 200 28, 240 16 C 280 4, 320 28, 360 16"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
        transition={{ duration: 1.8, delay: 0.3, ease: "easeInOut" }}
        className="stroke-[#333EA9]/20 dark:stroke-[#22D3EE]/30"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function NetworkGraph({ className }: { className?: string }) {
  const ref = React.useRef<SVGSVGElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })

  // Nodes positioned in an organic cluster
  const nodes = [
    { x: 60, y: 60 }, { x: 140, y: 40 }, { x: 200, y: 80 },
    { x: 100, y: 130 }, { x: 180, y: 150 }, { x: 40, y: 120 },
    { x: 230, y: 30 }, { x: 160, y: 100 }, { x: 80, y: 20 },
  ]
  // Edges connecting nodes
  const edges = [
    [0, 1], [0, 3], [0, 5], [0, 8],
    [1, 2], [1, 6], [1, 7],
    [2, 4], [2, 6],
    [3, 4], [3, 5], [3, 7],
    [4, 7],
    [5, 8],
    [6, 2],
    [7, 2], [7, 4],
    [8, 0], [8, 5],
  ]

  return (
    <svg ref={ref} viewBox="0 0 260 180" className={className} fill="none">
      {edges.map(([from, to], i) => (
        <motion.line
          key={i}
          x1={nodes[from].x}
          y1={nodes[from].y}
          x2={nodes[to].x}
          y2={nodes[to].y}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.25 } : {}}
          transition={{ duration: 1.2, delay: i * 0.04, ease: "easeInOut" }}
          className="stroke-[#333EA9]/30 dark:stroke-[#94A3B8]/30"
          strokeWidth="1"
        />
      ))}
      {nodes.map((n, i) => (
        <motion.circle
          key={i}
          cx={n.x}
          cy={n.y}
          r={i === 0 ? 8 : 4}
          initial={{ scale: 0, opacity: 0 }}
          animate={isInView ? { scale: 1, opacity: 1 } : {}}
          transition={{ duration: 0.4, delay: 0.5 + i * 0.08, ease: "easeOut" }}
          className={i === 0 ? "fill-[#333EA9] dark:fill-[#22D3EE]" : "fill-[#333EA9]/60 dark:fill-[#94A3B8]/60"}
        />
      ))}
    </svg>
  )
}

/* ─── Stats counter ─── */

function CountUp({ end, suffix = "", decimals = 0 }: { end: number; suffix?: string; decimals?: number }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true })

  React.useEffect(() => {
    if (!isInView) return
    let start = 0
    const duration = 1500
    const step = Math.max(1, Math.floor(end / 60))
    const timer = setInterval(() => {
      start += step
      if (start >= end) {
        start = end
        clearInterval(timer)
      }
      if (ref.current) ref.current.textContent = start.toLocaleString() + suffix
    }, duration / 60)
    return () => clearInterval(timer)
  }, [isInView, end, suffix])

  return <span ref={ref}>0{suffix}</span>
}

/* ─── Steps data ─── */

const steps = [
  {
    icon: Compass,
    title: "Discover",
    desc: "Answer a few questions about your stream, interests, and goals. Our engine matches you against 150+ careers in real time.",
  },
  {
    icon: BarChart3,
    title: "Analyze",
    desc: "See ranked matches with breakdowns across interest fit, salary alignment, difficulty, and skill overlap.",
  },
  {
    icon: Map,
    title: "Plan",
    desc: "Get a step-by-step roadmap built from prerequisite-constrained skill nodes. Every path is unique to you.",
  },
  {
    icon: Zap,
    title: "Grow",
    desc: "Track progress, close skill gaps, practice interviews, and update your profile as you evolve.",
  },
]

/* ─── Value pillars ─── */

const values = [
  {
    icon: GraduationCap,
    title: "Education-Aware",
    desc: "From Class 9 to PhD — roadmaps adapt to your exact academic stage and year.",
    accent: "#333EA9",
  },
  {
    icon: InfinityIcon,
    title: "Graph-Based",
    desc: "Not templates. Every roadmap is generated via graph traversal over prerequisite-constrained skill nodes.",
    accent: "#00B4D8",
  },
  {
    icon: Sparkles,
    title: "AI-Powered",
    desc: "Weighted scoring across interest, subject alignment, difficulty, salary, and effort — all tailored to you.",
    accent: "#10B981",
  },
  {
    icon: Zap,
    title: "Completely Free",
    desc: "No trials, no upgrades, no hidden charges. All features available at no cost, forever.",
    accent: "#F59E0B",
  },
]

/* ─── Page ─── */

export default function AboutPage() {
  const sectionRef = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  })

  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.97])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0])

  return (
    <div ref={sectionRef} className="min-h-screen">
      {/* ─── HERO ─── */}
      <motion.section
        style={{ scale: heroScale, opacity: heroOpacity }}
        className="relative flex min-h-[80vh] items-center overflow-hidden pt-24"
      >
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#333EA9]/5 via-transparent to-transparent dark:from-[#333EA9]/8" />

        {/* Decorative compass */}
        <div className="absolute right-[-5%] top-[5%] h-[400px] w-[400px] opacity-30 dark:opacity-20 pointer-events-none hidden lg:block">
          <CompassSVG className="h-full w-full" />
        </div>

        {/* Network graph decoration */}
        <div className="absolute left-[-3%] bottom-[10%] h-[260px] w-[260px] opacity-40 dark:opacity-25 pointer-events-none hidden lg:block">
          <NetworkGraph className="h-full w-full" />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <FadeIn delay={0.1}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#333EA9]/10 bg-[#333EA9]/5 px-4 py-1.5 text-xs font-medium text-[#333EA9] dark:border-white/10 dark:bg-white/5 dark:text-[#94A3B8]">
              <Sparkles className="h-3 w-3" />
              About Beacon
            </div>
          </FadeIn>

          <div className="mt-8 max-w-4xl">
            <RevealText
              as="h1"
              className="text-[clamp(3rem,9vw,6rem)] font-bold tracking-[-0.05em] leading-[1.02]"
              stagger={0.03}
              wordDelay={0.1}
            >
              We believe every student deserves a clear path forward.
            </RevealText>
          </div>

          {/* Animated underline */}
          <WaveUnderline className="mt-2 h-6 w-[300px] sm:w-[400px]" />

          <FadeIn delay={0.6}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-xl">
              Beacon is an AI-powered career guidance platform built for students at every stage —
              from first stream selection through career entry. We replace guesswork with data,
              generic advice with personalization, and anxiety with clarity.
            </p>
          </FadeIn>

          {/* Stats row */}
          <FadeIn delay={0.8}>
            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-8">
              {[
                { value: 150, suffix: "+", label: "Career Paths", sub: "across 6 categories" },
                { value: 100, suffix: "%", label: "Free Forever", sub: "for all students" },
                { value: 6, suffix: "", label: "Education Stages", sub: "Class 9 through PhD" },
                { value: 97, suffix: "%", label: "Match Accuracy", sub: "weighted scoring" },
              ].map((stat) => (
                <div key={stat.label} className="group">
                  <div className="text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] sm:text-4xl">
                    <CountUp end={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#333EA9] dark:text-[#22D3EE]">
                    {stat.label}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">{stat.sub}</div>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </motion.section>

      {/* ─── MISSION ─── */}
      <section className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <ScrollReveal direction="up" distance={40}>
                <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-bold tracking-[-0.03em] leading-[1.1] text-[#0F172A] dark:text-[#F1F5F9]">
                  Career guidance
                  <br />
                  <span className="text-[#333EA9] dark:text-[#22D3EE]">shouldn&apos;t be a luxury.</span>
                </h2>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={0.2} distance={30}>
                <p className="mt-6 text-base leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-lg">
                  Most career guidance tools are either too generic to be useful or locked behind
                  paywalls. We built Beacon to give every student — regardless of background, budget,
                  or geography — access to the same quality of career intelligence that top-tier
                  counselors provide.
                </p>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={0.35} distance={30}>
                <p className="mt-4 text-base leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-lg">
                  Our graph-based engine treates career planning as what it should be: a personal,
                  data-informed journey. Not a one-size-fits-all checklist.
                </p>
              </ScrollReveal>
            </div>

            <div className="lg:col-span-2 flex justify-center">
              <ScrollReveal direction="right" delay={0.2} distance={40}>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#333EA9]/20 via-[#00B4D8]/10 to-transparent rounded-3xl blur-2xl" />
                  <div className="relative rounded-2xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.04)] bg-white/80 dark:bg-white/[0.04] p-6 backdrop-blur-sm">
                    <NetworkGraph className="h-[200px] w-[260px]" />
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="relative py-24 sm:py-32">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#333EA9]/3 to-transparent dark:via-[#333EA9]/5" />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <h2 className="text-center text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.03em] text-[#0F172A] dark:text-[#F1F5F9]">
              How it works
            </h2>
            <p className="mt-3 text-center text-[#64748B] dark:text-[#94A3B8]">
              Four steps from curiosity to clarity.
            </p>
          </ScrollReveal>

          {/* SVG connector — visible above md */}
          <div className="mt-8 hidden w-full md:block">
            <ConnectorPath className="h-[60px] w-full" />
          </div>

          {/* Steps */}
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
            {steps.map((step, i) => (
              <StepCard key={step.title} step={step} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── VALUES ─── */}
      <section className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <h2 className="text-center text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.03em] text-[#0F172A] dark:text-[#F1F5F9]">
              What sets Beacon apart
            </h2>
            <p className="mt-3 text-center text-[#64748B] dark:text-[#94A3B8]">
              Four pillars that make career guidance actually useful.
            </p>
          </ScrollReveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-6">
            {values.map((v, i) => (
              <ScrollReveal key={v.title} direction="up" delay={i * 0.1} distance={30}>
                <div className="group relative overflow-hidden rounded-2xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.04)] bg-white/70 dark:bg-white/[0.04] p-6 shadow-sm backdrop-blur-sm transition-all duration-500 hover:shadow-xl hover:-translate-y-1">
                  {/* Hover gradient bar */}
                  <div
                    className="absolute top-0 left-0 h-1 w-0 transition-all duration-500 group-hover:w-full"
                    style={{ background: `linear-gradient(90deg, ${v.accent}, transparent)` }}
                  />
                  <div
                    className="mb-4 inline-flex rounded-xl p-3 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg"
                    style={{ background: `${v.accent}15` }}
                  >
                    <v.icon className="h-5 w-5" style={{ color: v.accent }} />
                  </div>
                  <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    {v.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                    {v.desc}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FOR EVERYONE ─── */}
      <section className="relative py-24 sm:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#333EA9]/3 to-transparent dark:via-[#333EA9]/5" />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <ScrollReveal direction="left" distance={40}>
              <div className="relative">
                {/* Decorative SVG */}
                <div className="absolute -top-8 -left-8 h-32 w-32 opacity-20 dark:opacity-10 pointer-events-none">
                  <svg viewBox="0 0 100 100" fill="none" className="h-full w-full">
                    <motion.circle
                      cx="50" cy="50" r="45"
                      className="stroke-[#333EA9] dark:stroke-[#22D3EE]"
                      strokeWidth="1"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 2, ease: "easeInOut" }}
                    />
                    <motion.circle
                      cx="50" cy="50" r="30"
                      className="stroke-[#333EA9]/50 dark:stroke-[#22D3EE]/50"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, delay: 0.5, ease: "easeInOut" }}
                    />
                    <motion.circle
                      cx="50" cy="50" r="10"
                      className="fill-[#333EA9]/20 dark:fill-[#22D3EE]/20"
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 1.2, ease: "easeOut" }}
                    />
                  </svg>
                </div>

                <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.03em] leading-[1.1] text-[#0F172A] dark:text-[#F1F5F9]">
                  Built for every
                  <br />
                  <span className="text-[#333EA9] dark:text-[#22D3EE]">stage of your journey.</span>
                </h2>
                <p className="mt-6 text-base leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-lg">
                  Whether you&apos;re in Class 9 choosing your stream, a BTech student picking a
                  specialization, or a graduate planning your next step — Beacon adapts to where you
                  are. Our education-aware engine filters careers and roadmaps by your academic stage,
                  from secondary school through PhD.
                </p>
                <p className="mt-4 text-base leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-lg">
                  No signup required to explore. No credit card. Just real, data-driven guidance.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right" delay={0.2} distance={40}>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Class 9-10", desc: "Stream selection guidance" },
                  { label: "Class 11-12", desc: "Career exploration + prep" },
                  { label: "Undergrad", desc: "Specialization + roadmaps" },
                  { label: "Graduate+", desc: "Advanced career planning" },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.3 + i * 0.1, ease: easeOut }}
                    className="group rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.04)] bg-white/60 dark:bg-white/[0.03] p-4 backdrop-blur-sm transition-all duration-300 hover:bg-white/90 dark:hover:bg-white/[0.06] hover:shadow-md"
                  >
                    <motion.div
                      className="mb-2 h-6 w-6 rounded-full border border-[#333EA9]/30 dark:border-[#22D3EE]/30 flex items-center justify-center"
                      whileHover={{ scale: 1.2, borderColor: "#333EA9" }}
                    >
                      <div className="h-2 w-2 rounded-full bg-[#333EA9]/40 dark:bg-[#22D3EE]/40" />
                    </motion.div>
                    <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      {item.label}
                    </h4>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {item.desc}
                    </p>
                  </motion.div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up" distance={50}>
            <div className="relative overflow-hidden rounded-3xl border border-[#333EA9]/15 bg-gradient-to-br from-[#333EA9] via-[#333EA9] to-[#1A237E] px-8 py-16 sm:px-16 sm:py-20 text-center">
              {/* Decorative SVG pattern */}
              <div className="absolute inset-0 pointer-events-none opacity-[0.04]">
                <svg className="h-full w-full">
                  <defs>
                    <pattern id="cta-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                      <circle cx="20" cy="20" r="1" fill="white" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#cta-grid)" />
                </svg>
              </div>

              {/* Animated glow */}
              <motion.div
                className="absolute top-0 left-1/2 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />

              <div className="relative z-10">
                <RevealText
                  as="h2"
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white"
                  stagger={0.04}
                  wordDelay={0.05}
                >
                  Ready to find your direction?
                </RevealText>

                <FadeIn delay={0.4}>
                  <p className="mt-4 text-lg text-white/70 max-w-md mx-auto">
                    Start exploring careers and building your personalized roadmap.
                    It&apos;s completely free.
                  </p>
                </FadeIn>

                <FadeIn delay={0.6}>
                  <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link href="/auth/signup">
                      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          size="lg"
                          className="rounded-xl bg-white px-8 py-6 text-base font-medium text-[#333EA9] shadow-xl transition-all hover:bg-white/90 hover:shadow-2xl"
                        >
                          Get Started Free
                          <Sparkles className="ml-2 h-4 w-4" />
                        </Button>
                      </motion.div>
                    </Link>
                    <Link href="/simulator">
                      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          variant="outline"
                          size="lg"
                          className="rounded-xl border-white/20 px-8 py-6 text-base font-medium text-white transition-all hover:bg-white/10"
                        >
                          Try Career Simulator
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </motion.div>
                    </Link>
                  </div>
                </FadeIn>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  )
}

/* ─── Step Card ─── */

function StepCard({ step, index }: { step: typeof steps[number]; index: number }) {
  return (
    <ScrollReveal direction="up" delay={index * 0.12} distance={30}>
      <motion.div
        className="group relative overflow-hidden rounded-2xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.04)] bg-white/70 dark:bg-white/[0.04] p-6 shadow-sm backdrop-blur-sm transition-all duration-500 hover:shadow-xl hover:-translate-y-1"
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
      >
        {/* Animated step number */}
        <div className="absolute top-3 right-3 text-[40px] font-black leading-none text-[#333EA9]/5 dark:text-white/[0.03] select-none transition-all duration-500 group-hover:text-[#333EA9]/10 dark:group-hover:text-white/[0.06] group-hover:scale-110">
          {String(index + 1).padStart(2, "0")}
        </div>

        <div
          className="mb-3 inline-flex rounded-xl p-3 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg"
          style={{ background: `linear-gradient(135deg, #333EA9${15}, #333EA9${8})` }}
        >
          <step.icon className="h-5 w-5 text-[#333EA9] dark:text-white/80" />
        </div>

        <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-300 group-hover:text-[#333EA9] dark:group-hover:text-[#22D3EE]">
          {step.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
          {step.desc}
        </p>
      </motion.div>
    </ScrollReveal>
  )
}
