"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Bug, Send, CheckCircle2, AlertCircle, X, Loader2, Camera } from "lucide-react"
import { Button } from "@/components/ui/button"

const categories = [
  { id: "bug", label: "Bug Report" },
  { id: "feature", label: "Feature Request" },
  { id: "ui", label: "UI Issue" },
  { id: "other", label: "Other" },
]

interface BugReportModalProps {
  open: boolean
  onClose: () => void
}

export function BugReportModal({ open, onClose }: BugReportModalProps) {
  const [step, setStep] = useState<"form" | "success">("form")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("bug")
  const [email, setEmail] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (open) {
      setStep("form")
      setTitle("")
      setDescription("")
      setCategory("bug")
      setEmail("")
      setError("")
    }
  }, [open])

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) return
    setSending(true)
    setError("")
    try {
      const res = await fetch("/api/feedback/bug", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), category, email: email.trim() || undefined }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Failed to send report")
      }
      setStep("success")
      setTimeout(() => onClose(), 3000)
    } catch (e: any) {
      setError(e.message || "Something went wrong")
    } finally {
      setSending(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[rgba(15,23,42,0.08)] bg-white shadow-2xl dark:border-[rgba(255,255,255,0.08)] dark:bg-[#0F172A]"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:hover:bg-[#1E293B] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {step === "form" ? (
              <>
                {/* Header */}
                <div className="px-6 pt-6 pb-4 border-b border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)]">
                  <div className="flex items-center gap-3">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 15 }}
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#333EA9]/10"
                    >
                      <Bug className="h-5 w-5 text-[#333EA9]" />
                    </motion.div>
                    <div>
                      <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">Report a Bug</h2>
                      <p className="text-xs text-[#64748B]">Help us improve Beacon for everyone</p>
                    </div>
                  </div>
                </div>

                {/* Form */}
                <div className="p-6 space-y-5">
                  {/* Category selector */}
                  <div className="flex gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                          category === cat.id
                            ? "bg-[#333EA9] text-white shadow-sm"
                            : "bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0] dark:bg-[#1E293B] dark:text-[#94A3B8] dark:hover:bg-[#1E2235]"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Email (optional) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                      Your Email <span className="text-[#94A3B8]">(optional — so we can follow up)</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-[rgba(15,23,42,0.12)] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-all focus:border-[#333EA9] focus:ring-1 focus:ring-[#333EA9]/20 dark:border-[rgba(255,255,255,0.12)] dark:bg-[#12141E] dark:text-[#F1F5F9] dark:focus:border-[#333EA9]"
                    />
                  </div>

                  {/* Title */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">Title</label>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Brief summary of the issue..."
                      className="w-full rounded-lg border border-[rgba(15,23,42,0.12)] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-all focus:border-[#333EA9] focus:ring-1 focus:ring-[#333EA9]/20 dark:border-[rgba(255,255,255,0.12)] dark:bg-[#12141E] dark:text-[#F1F5F9] dark:focus:border-[#333EA9]"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">Description</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Tell us what happened, steps to reproduce, and what you expected..."
                      rows={4}
                      className="w-full resize-none rounded-lg border border-[rgba(15,23,42,0.12)] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-all focus:border-[#333EA9] focus:ring-1 focus:ring-[#333EA9]/20 dark:border-[rgba(255,255,255,0.12)] dark:bg-[#12141E] dark:text-[#F1F5F9] dark:focus:border-[#333EA9]"
                    />
                  </div>

                  {/* Error */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 rounded-lg bg-[#EF4444]/10 px-3 py-2"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                      <span className="text-xs text-[#EF4444]">{error}</span>
                    </motion.div>
                  )}

                  {/* Submit */}
                  <Button
                    onClick={handleSubmit}
                    disabled={!title.trim() || !description.trim() || sending}
                    variant="shader" className="w-full rounded-xl py-2.5 text-sm font-medium transition-all disabled:opacity-50 gap-2"
                  >
                    {sending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send Report
                      </>
                    )}
                  </Button>

                  <p className="text-center text-[10px] text-[#94A3B8]">
                    Your report helps us make Beacon better. Thank you!
                  </p>
                </div>
              </>
            ) : (
              /* Success state */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center px-6 py-16"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.1 }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#10B981]/10 mb-4"
                >
                  <CheckCircle2 className="h-8 w-8 text-[#10B981]" />
                </motion.div>
                <motion.h3
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Thanks for the feedback!
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mt-1 text-sm text-[#64748B] text-center"
                >
                  We review every report and use it to improve Beacon.
                </motion.p>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
