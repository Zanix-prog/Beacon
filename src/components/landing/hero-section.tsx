"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  Sparkles,
  Compass,
  Map,
  BarChart3,
  FileText,
  Mic,
  ChevronDown,
  Globe,
  Award,
} from "lucide-react"
import { motion, useScroll, useTransform, useSpring } from "framer-motion"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RevealText } from "@/components/animations/reveal-text"

const easeOut = [0.25, 0.1, 0.25, 1] as [number, number, number, number]

const particles = [
  { id: 0, x: 15, y: 12, size: 6, duration: 14, delay: 0, color: "#333EA9" },
  { id: 1, x: 70, y: 20, size: 9, duration: 16, delay: 1.5, color: "#00B4D8" },
  { id: 2, x: 82, y: 65, size: 5, duration: 12, delay: 0.8, color: "#333EA9" },
  { id: 3, x: 30, y: 75, size: 7, duration: 18, delay: 2.5, color: "#00B4D8" },
  { id: 4, x: 50, y: 88, size: 6, duration: 13, delay: 3.5, color: "#333EA9" },
  { id: 5, x: 88, y: 35, size: 8, duration: 15, delay: 1, color: "#00B4D8" },
]

const stats = [
  { icon: Compass, value: "114+", label: "Career Paths" },
  { icon: BarChart3, value: "Smart", label: "Matching" },
  { icon: Globe, value: "95%", label: "Match Accuracy" },
  { icon: Award, value: "Free", label: "For Students" },
]

export function HeroSection() {
  const ref = React.useRef(null)
  const [mounted, setMounted] = React.useState(false)
  const [mousePos, setMousePos] = React.useState({ x: 0.5, y: 0.5 })

  React.useEffect(() => { setMounted(true) }, [])

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  })

  const smoothProgress = useSpring(scrollYProgress, { damping: 20, stiffness: 100 })
  const opacity = useTransform(smoothProgress, [0, 0.8], [1, 0])
  const scale = useTransform(smoothProgress, [0, 1], [1, 0.95])

  const handleMouseMove = React.useCallback((e: React.MouseEvent) => {
    const { clientX, clientY } = e
    setMousePos({ x: clientX / window.innerWidth, y: clientY / window.innerHeight })
  }, [])

  return (
    <section
      ref={ref}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-20 sm:pt-32 sm:pb-24"
    >
      {/* Ambient gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#333EA9]/3 via-transparent to-transparent dark:from-[#333EA9]/5" />

      {/* Floating orbs — client only */}
      {mounted && particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: p.size * 5,
            height: p.size * 5,
            background: `radial-gradient(circle at 30% 30%, ${p.color}20, transparent 70%)`,
            left: `${p.x}%`,
            top: `${p.y}%`,
            filter: "blur(12px)",
          }}
          animate={{
            x: [0, 40, -25, 15, 0],
            y: [0, -30, 20, -15, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Cursor-reactive glow */}
      <motion.div
        className="absolute pointer-events-none"
        style={{
          width: "700px",
          height: "700px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(51,62,169,0.05) 0%, transparent 60%)",
          left: `calc(${mousePos.x * 100}% - 350px)`,
          top: `calc(${mousePos.y * 100}% - 350px)`,
        }}
      />

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.02]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #333EA9 1px, transparent 1px), linear-gradient(to bottom, #333EA9 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <motion.div style={{ opacity, scale }} className="relative w-full">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
            {/* LEFT COLUMN */}
            <div className="relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: easeOut }}
              >
                <Link href="/simulator">
                  <Badge className="mb-6 group cursor-pointer bg-gradient-to-r from-[#333EA9]/10 to-[#00B4D8]/10 dark:from-white/10 dark:to-white/5 backdrop-blur-sm border border-[#333EA9]/10 text-[#333EA9] dark:text-[#94A3B8] hover:bg-[#333EA9]/15 px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-300">
                    <Sparkles className="mr-1.5 h-3 w-3" />
                    Now free for all students
                    <ArrowRight className="ml-1.5 h-3 w-3 inline transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Badge>
                </Link>
              </motion.div>

              {/* Big heading with reveal */}
              <RevealText
                as="h1"
                className="text-[clamp(2.8rem,7vw,5rem)] font-bold tracking-[-0.04em] leading-[1.02]"
                stagger={0.035}
                wordDelay={0.08}
              >
                Shape your future with AI-powered career guidance.
              </RevealText>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5, ease: easeOut }}
                className="mt-6 max-w-xl text-lg leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-xl"
              >
                Discover career paths, analyze your resume, practice interviews,
                and track your growth — powered by intelligent matching.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6, ease: easeOut }}
                className="mt-8 flex flex-wrap gap-3"
              >
                <Link href="/auth/signup">
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      size="lg"
                      variant="shader"
                      className="rounded-2xl px-8 py-6 text-base font-semibold shadow-lg hover:shadow-xl hover:shadow-[#333EA9]/25 transition-all duration-300"
                    >
                      Start Your Journey
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </motion.div>
                </Link>
                <Link href="/careers">
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      size="lg"
                      variant="outline"
                      className="rounded-2xl border-[#333EA9]/15 dark:border-white/10 px-8 py-6 text-base font-medium text-[#333EA9] dark:text-[#E2E8F0] hover:bg-[#333EA9]/5 hover:border-[#333EA9]/25 transition-all duration-300"
                    >
                      Explore Careers
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>

              {/* Stats row */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.7, ease: easeOut }}
                className="mt-10 flex flex-wrap gap-6 sm:gap-8"
              >
                {stats.map((s) => (
                  <div key={s.label} className="flex items-center gap-2">
                    <s.icon className="h-4 w-4 text-[#333EA9]/60 dark:text-[#94A3B8]/60" />
                    <div>
                      <span className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                        {s.value}
                      </span>
                      <span className="ml-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                        {s.label}
                      </span>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* RIGHT COLUMN — Feature Cards Grid */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: easeOut }}
              className="relative"
            >
              {/* Ambient glow */}
              <div className="absolute -inset-6 bg-gradient-to-br from-[#333EA9]/10 via-[#00B4D8]/8 to-transparent rounded-[40px] blur-3xl" />

              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Compass, label: "Career Discovery", desc: "Find paths that fit you", color: "#333EA9", gradient: "from-[#333EA9]/10 to-[#4A56C9]/5" },
                  { icon: Map, label: "Smart Roadmaps", desc: "Step-by-step learning plans", color: "#00B4D8", gradient: "from-[#00B4D8]/10 to-[#0090B0]/5" },
                  { icon: BarChart3, label: "Skill Gap Analysis", desc: "Know what to learn next", color: "#10B981", gradient: "from-[#10B981]/10 to-[#059669]/5" },
                  { icon: FileText, label: "Resume AI", desc: "ATS analysis & scoring", color: "#F59E0B", gradient: "from-[#F59E0B]/10 to-[#D97706]/5" },
                  { icon: Mic, label: "Interview Coach", desc: "Practice with feedback", color: "#8B5CF6", gradient: "from-[#8B5CF6]/10 to-[#7C3AED]/5" },
                  { icon: Sparkles, label: "Future Simulator", desc: "Explore career futures", color: "#EC4899", gradient: "from-[#EC4899]/10 to-[#DB2777]/5" },
                ].map((feature) => (
                  <FeatureCard key={feature.label} feature={feature} />
                ))}
              </div>

            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.6 }}
      >
        <motion.span
          className="text-[10px] font-medium text-[#64748B]/50 dark:text-[#94A3B8]/50 tracking-[0.2em] uppercase"
          animate={{ y: [0, 3, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          Scroll
        </motion.span>
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="h-3.5 w-3.5 text-[#64748B]/40 dark:text-[#94A3B8]/40" />
        </motion.div>
      </motion.div>
    </section>
  )
}

function FeatureCard({
  feature,
}: {
  feature: { icon: React.ElementType; label: string; desc: string; color: string; gradient: string }
}) {
  const cardRef = React.useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: y * -8, y: x * 8 })
  }

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 })

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: easeOut }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative overflow-hidden rounded-2xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.04)] bg-white/70 dark:bg-white/[0.04] p-4 shadow-sm backdrop-blur-sm transition-all duration-500 hover:shadow-xl hover:-translate-y-1"
      style={{
        transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 0.1s ease-out, box-shadow 0.4s ease",
      }}
    >
      {/* Hover glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(400px circle at 50% 50%, ${feature.color}08, transparent 60%)`,
        }}
      />
      <div
        className="mb-3 inline-flex rounded-xl p-2.5 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg"
        style={{ background: `linear-gradient(135deg, ${feature.color}15, ${feature.color}08)` }}
      >
        <feature.icon className="h-4 w-4" style={{ color: feature.color }} />
      </div>
      <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-300 group-hover:text-[#333EA9]">
        {feature.label}
      </h3>
      <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
        {feature.desc}
      </p>
    </motion.div>
  )
}
