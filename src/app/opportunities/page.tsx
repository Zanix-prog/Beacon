'use client'

import { motion } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Briefcase, Bell, Sparkles, Mail } from "lucide-react"
import { useState } from "react"

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

const features = [
  {
    icon: Briefcase,
    title: "Curated Opportunities",
    desc: "Internships, jobs, scholarships, and fellowships matched to your profile and career goals.",
    color: "#333EA9",
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    desc: "Get notified when new opportunities match your skills, interests, and target companies.",
    color: "#10B981",
  },
  {
    icon: Sparkles,
    title: "Personalized Matches",
    desc: "Beacon learns your preferences and surfaces the most relevant opportunities automatically.",
    color: "#8B5CF6",
  },
]

export default function OpportunitiesPage() {
  const [email, setEmail] = useState("")
  const [subscribed, setSubscribed] = useState(false)

  return (
    <motion.div initial="hidden" animate="show" variants={container} className="space-y-8">
      <motion.div variants={item} className="rounded-2xl bg-gradient-to-br from-[#333EA9] to-[#99B4E4] px-8 py-12 text-white">
        <Badge className="mb-4 bg-white/15 text-white border-0 hover:bg-white/20">
          <Sparkles className="mr-1 size-3" /> Coming Soon
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight">Opportunity Hub</h1>
        <p className="mt-2 text-white/80 max-w-lg">Discover internships, jobs, scholarships, and fellowships tailored to your career path.</p>
      </motion.div>

      <motion.div variants={item} className="grid gap-6 sm:grid-cols-3">
        {features.map((f) => (
          <Card key={f.title} className="border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] p-6 hover:shadow-lg transition-all">
            <div className="flex size-12 items-center justify-center rounded-xl mb-4" style={{ backgroundColor: f.color + "12" }}>
              <f.icon className="size-6" style={{ color: f.color }} />
            </div>
            <h3 className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{f.title}</h3>
            <p className="mt-1 text-sm text-[#64748B]">{f.desc}</p>
          </Card>
        ))}
      </motion.div>

      <motion.div variants={item}>
        <Card className="border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] overflow-hidden">
          <div className="grid md:grid-cols-2">
            <div className="p-10 flex flex-col justify-center">
              <Badge className="mb-3 bg-[#333EA9]/10 text-[#333EA9] border-0 self-start">
                <Bell className="mr-1 size-3" /> Notify Me
              </Badge>
              <h2 className="text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">Get notified when we launch</h2>
              <p className="mt-2 text-sm text-[#64748B]">Be the first to know when the Opportunity Hub goes live. No spam, just relevant updates.</p>
              {subscribed ? (
                <div className="mt-6 flex items-center gap-3 rounded-lg bg-[#10B981]/10 p-4">
                  <div className="flex size-8 items-center justify-center rounded-full bg-[#10B981]">
                    <Mail className="size-4 text-white" />
                  </div>
                  <p className="text-sm font-medium text-[#10B981]">You&apos;re on the list!</p>
                </div>
              ) : (
                <div className="mt-6 flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1 rounded-lg border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-white dark:bg-[#12141E] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F1F5F9] outline-none focus:border-[#333EA9] focus:ring-1 focus:ring-[#333EA9]/20"
                  />
                   <Button onClick={() => { if (email) setSubscribed(true) }} variant="shader" className="shrink-0">
                    Notify Me
                  </Button>
                </div>
              )}
            </div>
            <div className="hidden md:flex items-center justify-center bg-gradient-to-br from-[#333EA9]/5 to-[#99B4E4]/5 p-10">
              <div className="relative">
                <div className="flex size-24 items-center justify-center rounded-2xl bg-gradient-to-br from-[#333EA9] to-[#99B4E4] shadow-xl">
                  <Briefcase className="size-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 flex size-8 items-center justify-center rounded-full bg-[#10B981] text-white text-xs font-bold">!</div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card className="border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] p-8 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#333EA9]/10 to-[#99B4E4]/10 mb-4">
            <Briefcase className="size-8 text-[#333EA9]" />
          </div>
          <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">No listings yet — we&apos;re building</h2>
          <p className="mt-2 text-sm text-[#64748B] max-w-md mx-auto">
            Instead of filling this page with made-up listings, we&apos;re taking the time to build a real opportunity engine that finds genuine internships, jobs, and scholarships matched to you.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {["Internships", "Jobs", "Scholarships", "Fellowships", "Competitions"].map((tag) => (
              <Badge key={tag} variant="outline" className="text-[#64748B] border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)]">{tag}</Badge>
            ))}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  )
}
