"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Check, Copy, Share2, Sparkles, X } from "lucide-react"

interface ShareCardProps {
  path: {
    id: string
    title: string
    salary_min: number
    salary_max: number
    timeline_months: number
    demand_level: string
    growth_potential: number
    difficulty: string
  }
  onClose: () => void
}

const demandLabels: Record<string, string> = {
  very_high: "Very High",
  high: "High",
  medium: "Medium",
  low: "Low",
}

export function ShareCard({ path, onClose }: ShareCardProps) {
  const [copied, setCopied] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [onClose])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [onClose])

  const shareUrl = `${window.location.origin}/simulator?career=${encodeURIComponent(path.title)}`
  const shareText = `I found my future career path: ${path.title} on Beacon! Salary range: $${(path.salary_min/1000).toFixed(0)}k-$${(path.salary_max/1000).toFixed(0)}k | Timeline: ${path.timeline_months} months | Growth: ${path.growth_potential}%`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      toast.success("Link copied to clipboard!")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Failed to copy link")
    }
  }

  const handleShare = async () => {
    if (typeof navigator.share !== "undefined") {
      try {
        await navigator.share({ title: path.title, text: shareText, url: shareUrl })
      } catch {}
    } else {
      handleCopy()
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      >
        <motion.div
          ref={cardRef}
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-[#12141E]"
        >
          {/* Header gradient */}
          <div className="relative bg-gradient-to-br from-[#333EA9] to-[#1A237E] px-6 pb-6 pt-8 text-center text-white">
            <button
              onClick={onClose}
              className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white/80 transition-colors hover:bg-white/30 border border-white/10"
            >
              <X className="h-4 w-4" />
            </button>

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 12 }}
              className="mb-3 flex items-center justify-center gap-2"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">Beacon</span>
            </motion.div>

            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl font-bold"
            >
              {path.title}
            </motion.h3>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-4 flex items-center justify-center gap-4 text-sm"
            >
              <div>
                <div className="text-2xl font-bold">${(path.salary_min / 1000).toFixed(0)}k-${(path.salary_max / 1000).toFixed(0)}k</div>
                <div className="text-[10px] text-white/60">Salary</div>
              </div>
              <div className="h-10 w-px bg-white/20" />
              <div>
                <div className="text-2xl font-bold">{path.timeline_months}mo</div>
                <div className="text-[10px] text-white/60">Timeline</div>
              </div>
              <div className="h-10 w-px bg-white/20" />
              <div>
                <div className="text-2xl font-bold">{path.growth_potential}%</div>
                <div className="text-[10px] text-white/60">Growth</div>
              </div>
            </motion.div>
          </div>

          {/* Body */}
          <div className="space-y-4 p-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex items-center justify-center gap-2"
            >
              <Badge className="bg-[#10B981]/10 text-[#10B981] border-0 font-medium">
                Demand: {demandLabels[path.demand_level] || path.demand_level}
              </Badge>
              <Badge className="bg-[#333EA9]/10 text-[#333EA9] border-0 font-medium">
                {path.difficulty}
              </Badge>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="flex gap-2"
            >
              <Button
                size="sm"
                variant="shader" className="flex-1 gap-2 rounded-xl shadow-sm"
                onClick={handleShare}
              >
                <Share2 className="h-4 w-4" />
                {typeof navigator.share !== "undefined" ? "Share" : "Copy Link"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-2 rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]"
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[#10B981]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
