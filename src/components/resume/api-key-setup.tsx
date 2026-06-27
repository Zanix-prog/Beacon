'use client'

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Key, Shield, CheckCircle2, AlertCircle, Loader2, ExternalLink, Copy, Eye, EyeOff, Trash2, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"

interface GroqStatus {
  hasKey: boolean
  keyValid: boolean
  connected: boolean
  connectedAt: string | null
}

interface ApiKeySetupProps {
  groq: GroqStatus
  onKeySaved: () => void
  onKeyRemoved: () => void
}

const groqSteps = [
  { number: 1, title: "Go to Groq Console", detail: "Visit console.groq.com and sign in with your Google or GitHub account." },
  { number: 2, title: "Navigate to API Keys", detail: "Go to the API Keys section in the left sidebar." },
  { number: 3, title: "Create a Key", detail: "Click 'Create API Key', give it a name like 'Beacon', and click submit." },
  { number: 4, title: "Copy the Key", detail: "Copy the API key (starts with 'gsk_...')." },
  { number: 5, title: "Paste into Beacon", detail: "Paste it below. Your key is encrypted and stored securely." },
]

export function ApiKeySetup({ groq, onKeySaved, onKeyRemoved }: ApiKeySetupProps) {
  const [apiKey, setApiKey] = useState("")
  const [showKey, setShowKey] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [copied, setCopied] = useState(false)
  const [showGuide, setShowGuide] = useState(true)

  const handleSave = async () => {
    if (!apiKey.trim()) return
    setSaving(true)
    setError("")
    try {
      const res = await fetch('/api/resume/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKey.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save key')
      setSuccess('Groq API key saved securely!')
      setApiKey("")
      onKeySaved()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const handleRemove = async () => {
    setError("")
    try {
      const res = await fetch('/api/resume/settings', { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to remove key')
      onKeyRemoved()
      setSuccess('')
    } catch (e: any) {
      setError(e.message)
    }
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Never'
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    } catch { return dateStr }
  }

  return (
    <div className="space-y-4">
      {/* Groq Header */}
      <div className="flex items-center gap-2 px-1 mb-1">
        <Zap className="h-4 w-4 text-[#8B5CF6]" />
        <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          Groq API Key
        </span>
        {groq.hasKey && (
          <span className={`inline-block h-2 w-2 rounded-full ${groq.connected ? 'bg-[#10B981]' : 'bg-[#F59E0B]'}`} />
        )}
      </div>

      {/* Connection Status */}
      {groq.hasKey && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-xl border p-4 ${
            groq.keyValid
              ? 'border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A]'
              : 'border-[#EF4444]/30 bg-[#EF4444]/5'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                !groq.keyValid ? 'bg-[#EF4444]/10' : groq.connected ? 'bg-[#10B981]/10' : 'bg-[#F59E0B]/10'
              }`}>
                {!groq.keyValid ? (
                  <AlertCircle className="h-4 w-4 text-[#EF4444]" />
                ) : groq.connected ? (
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-[#F59E0B]" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {!groq.keyValid ? 'Key Needs Re-entry' : groq.connected ? 'Groq API Connected' : 'Groq API Issue'}
                </p>
                <p className="text-xs text-[#64748B]">
                  {!groq.keyValid
                    ? 'Encryption key changed. Please re-enter your Groq API key below.'
                    : groq.connected
                    ? `Last connected: ${formatDate(groq.connectedAt)}`
                    : 'Key saved but not tested yet'}
                </p>
              </div>
            </div>
            <Button onClick={handleRemove} variant="outline" size="sm" className="gap-1 text-[10px] text-[#EF4444] border-[#EF4444]/30 hover:bg-[#EF4444]/10 h-8">
              <Trash2 className="h-3 w-3" />
              Remove
            </Button>
          </div>
        </motion.div>
      )}

      {/* Guide Toggle */}
      <button
        onClick={() => setShowGuide(!showGuide)}
        className="flex w-full items-center justify-between rounded-xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A] p-3.5 text-left transition-all"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B5CF6]/10">
            <Zap className="h-4 w-4 text-[#8B5CF6]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              How to Get Your Groq API Key
            </p>
            <p className="text-xs text-[#64748B]">
              Free tier — 40 req/min, no credit card needed
            </p>
          </div>
        </div>
        <span className="text-xs text-[#64748B]">{showGuide ? '▲' : '▼'}</span>
      </button>

      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="grid gap-2 sm:grid-cols-2">
              {groqSteps.map((step, i) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#0F172A] p-3"
                >
                  <div className="mb-1.5 flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-bold bg-[#8B5CF6]/10 text-[#8B5CF6]">
                    {step.number}
                  </div>
                  <h4 className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{step.title}</h4>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">{step.detail}</p>
                </motion.div>
              ))}
            </div>

            <a
              href="https://console.groq.com/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all border border-[#8B5CF6]/20 bg-[#8B5CF6]/5 text-[#8B5CF6] hover:bg-[#8B5CF6]/10"
            >
              <ExternalLink className="h-4 w-4" />
              Open Groq Console
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* API Key Input */}
      <div className="rounded-xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A] p-5">
        <div className="flex items-center gap-2 mb-1">
          <Key className="h-4 w-4 text-[#64748B]" />
          <label className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
            {groq.hasKey ? 'Update Your Groq Key' : 'Enter Your Groq API Key'}
          </label>
        </div>
        <p className="mb-4 text-xs text-[#64748B]">
          Your key is encrypted with AES-256 and never shared. Used only for your own analysis.
        </p>

        <div className="relative">
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => { setApiKey(e.target.value); setError('') }}
            placeholder="gsk_..."
            className="w-full rounded-lg border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#F8FAFC] dark:bg-[#12141E] px-3 py-2.5 pr-20 text-sm text-[#0F172A] dark:text-[#F1F5F9] outline-none transition-all focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]/20"
          />
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <button
              onClick={() => setShowKey(!showKey)}
              className="flex h-7 w-7 items-center justify-center rounded text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
            >
              {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
            {apiKey && (
              <button
                onClick={() => handleCopy(apiKey)}
                className="flex h-7 w-7 items-center justify-center rounded text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
              >
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            )}
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-start gap-2 rounded-lg bg-[#EF4444]/10 px-3 py-2"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
              <p className="text-xs text-[#EF4444]">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-center gap-2 rounded-lg bg-[#10B981]/10 px-3 py-2"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
              <p className="text-xs text-[#10B981]">{success}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-4 flex items-center gap-3">
          <Button
            onClick={handleSave}
            disabled={!apiKey.trim() || saving}
            className="text-white text-sm gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED]"
          >
            {saving ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
            ) : (
              <><Shield className="h-4 w-4" /> Save Securely</>
            )}
          </Button>
          <p className="text-[10px] text-[#94A3B8]">
            <Shield className="mr-0.5 inline h-3 w-3" />
            AES-256 encrypted
          </p>
        </div>
      </div>

      {/* Trust Messaging */}
      <div className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-gradient-to-r from-[#8B5CF6]/5 to-transparent p-4">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]" />
          <div>
            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Your Privacy is Protected</p>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Your API key is encrypted using AES-256-GCM before storage and is never exposed to the frontend.
              Your resume data is processed privately through your own API key and is never shared with other users.
              You can delete your key and all associated data at any time.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
