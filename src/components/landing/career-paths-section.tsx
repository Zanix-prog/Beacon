"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useInView } from "framer-motion"
import { ArrowRight, Briefcase, Cpu, Heart, DollarSign, Palette, BookOpen } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ScrollReveal } from "@/components/animations/scroll-reveal"
import { RevealText } from "@/components/animations/reveal-text"

const paths = [
  {
    title: "Software Engineering",
    icon: Cpu,
    color: "#333EA9",
    bgLight: "bg-[#333EA9]/10",
    salary: "$70K - $150K",
    growth: "+25%",
    roles: "12,400 open",
    desc: "Build the systems that power our world",
  },
  {
    title: "Data Science & AI",
    icon: Briefcase,
    color: "#00B4D8",
    bgLight: "bg-[#00B4D8]/10",
    salary: "$80K - $160K",
    growth: "+31%",
    roles: "8,900 open",
    desc: "Turn data into decisions with intelligence",
  },
  {
    title: "Healthcare",
    icon: Heart,
    color: "#10B981",
    bgLight: "bg-[#10B981]/10",
    salary: "$60K - $130K",
    growth: "+16%",
    roles: "15,200 open",
    desc: "Make a difference in people's lives",
  },
  {
    title: "Business & Finance",
    icon: DollarSign,
    color: "#F59E0B",
    bgLight: "bg-[#F59E0B]/10",
    salary: "$65K - $140K",
    growth: "+12%",
    roles: "10,600 open",
    desc: "Drive strategy and growth in organizations",
  },
  {
    title: "Design & Creative",
    icon: Palette,
    color: "#8B5CF6",
    bgLight: "bg-[#8B5CF6]/10",
    salary: "$55K - $120K",
    growth: "+18%",
    roles: "6,800 open",
    desc: "Create experiences that inspire",
  },
  {
    title: "Education & Research",
    icon: BookOpen,
    color: "#EC4899",
    bgLight: "bg-[#EC4899]/10",
    salary: "$48K - $95K",
    growth: "+10%",
    roles: "5,100 open",
    desc: "Shape minds and advance knowledge",
  },
]

export function CareerPathsSection() {
  return (
    <section id="careers" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="mx-auto max-w-2xl text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#333EA9]/20 bg-[#333EA9]/5 px-4 py-1.5 text-sm font-medium text-[#333EA9] dark:border-[#333EA9]/30 dark:bg-[#333EA9]/10 mb-6">
            Explore Possibilities
          </div>
          <RevealText
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
            stagger={0.04}
          >
            Find the path that fits you.
          </RevealText>
          <p className="mt-4 text-lg text-[#64748B] dark:text-[#94A3B8] max-w-md mx-auto">
            Browse 114+ career paths matched to your unique skills and
            interests.
          </p>
        </ScrollReveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paths.map((path, index) => (
            <PathCard key={path.title} path={path} index={index} />
          ))}
        </div>

        <ScrollReveal direction="up" delay={0.5} className="mt-10 text-center">
          <Link href="/simulator">
            <Button
              variant="outline"
              className="rounded-xl border-[#333EA9]/15 px-7 py-6 text-base font-medium text-[#333EA9] hover:bg-[#333EA9]/5"
            >
              Explore All 114+ Paths{" "}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </ScrollReveal>
      </div>
    </section>
  )
}

function PathCard({
  path,
  index,
}: {
  path: (typeof paths)[0]
  index: number
}) {
  const [hovered, setHovered] = React.useState(false)

  return (
    <ScrollReveal direction="up" delay={index * 0.08} distance={30}>
      <motion.div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="group relative overflow-hidden rounded-2xl border border-[rgba(15,23,42,0.06)] bg-white p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:border-[rgba(255,255,255,0.06)] dark:bg-[#12141E] cursor-pointer"
      >
        {/* Top section */}
        <div className="flex items-start mb-4">
          <div
            className={`inline-flex rounded-xl p-3 ${path.bgLight} transition-transform duration-300 group-hover:scale-110`}
          >
            <path.icon className="h-5 w-5" style={{ color: path.color }} />
          </div>
        </div>

        <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          {path.title}
        </h3>
        <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
          {path.desc}
        </p>

        {/* Stats */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-[#F1F5F9]/70 dark:bg-[#1E2235]/70 p-2.5 text-center">
            <p className="text-[10px] font-medium text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider">
              Salary
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              {path.salary}
            </p>
          </div>
          <div className="rounded-lg bg-[#F1F5F9]/70 dark:bg-[#1E2235]/70 p-2.5 text-center">
            <p className="text-[10px] font-medium text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider">
              Growth
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#10B981] number-transition">
              {path.growth}
            </p>
          </div>
          <div className="rounded-lg bg-[#F1F5F9]/70 dark:bg-[#1E2235]/70 p-2.5 text-center">
            <p className="text-[10px] font-medium text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider">
              Open Roles
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              {path.roles}
            </p>
          </div>
        </div>

        {/* Hover CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={hovered ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.2 }}
          className="mt-4"
        >
          <Link href="/auth/signup">
            <Button
              size="sm"
              className="w-full rounded-xl gap-1.5 transition-all"
              style={{ backgroundColor: path.color }}
            >
              Explore Path <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </ScrollReveal>
  )
}
