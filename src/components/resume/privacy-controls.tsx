'use client'

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Shield, Trash2, AlertCircle, CheckCircle2, Loader2, Key, FileText, History } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PrivacyControlsProps {
  hasKey: boolean
  hasHistory: boolean
  onDataCleared: () => void
  onKeyRemoved: () => void
}

export function PrivacyControls({ hasKey, hasHistory, onDataCleared, onKeyRemoved }: PrivacyControlsProps) {
  const [clearingData, setClearingData] = useState(false)
  const [removingKey, setRemovingKey] = useState(false)
  const [clearingHistory, setClearingHistory] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleClearData = async () => {
    if (!confirm('Are you sure you want to delete all resume data? This cannot be undone.')) return
    setClearingData(true)
    setMessage(null)
    try {
      const res = await fetch('/api/resume/delete', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setMessage({ type: 'success', text: 'All resume data deleted permanently.' })
      onDataCleared()
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message })
    } finally {
      setClearingData(false)
    }
  }

  const handleClearHistory = async () => {
    setClearingHistory(true)
    setMessage(null)
    try {
      const res = await fetch('/api/resume/history', { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setMessage({ type: 'success', text: 'Analysis history cleared.' })
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message })
    } finally {
      setClearingHistory(false)
    }
  }

  const handleRemoveKey = async () => {
    if (!confirm('Remove your API key? You will need to re-enter it to use resume analysis.')) return
    setRemovingKey(true)
    setMessage(null)
    try {
      const res = await fetch('/api/resume/settings', { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setMessage({ type: 'success', text: 'API key removed.' })
      onKeyRemoved()
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message })
    } finally {
      setRemovingKey(false)
    }
  }

  return (
    <div className="rounded-xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A] overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#333EA9]/10">
          <Shield className="h-4 w-4 text-[#333EA9]" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Privacy & Data</h3>
          <p className="text-xs text-[#64748B]">Manage your data and connected services</p>
        </div>
      </div>

      {/* Trust messaging */}
      <div className="border-b border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] px-5 py-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { text: 'Your resume stays private.', icon: Shield },
            { text: 'API keys are encrypted securely.', icon: Key },
            { text: 'Your data is never shared publicly.', icon: FileText },
            { text: 'You can delete your data anytime.', icon: Trash2 },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-[#64748B]">
              <item.icon className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="p-5 space-y-3">
        {hasKey && (
          <Button
            onClick={handleRemoveKey}
            disabled={removingKey}
            variant="outline"
            className="w-full justify-start gap-2 text-sm border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/10"
          >
            {removingKey ? <Loader2 className="h-4 w-4 animate-spin" /> : <Key className="h-4 w-4" />}
            {removingKey ? 'Removing...' : 'Remove API Key'}
          </Button>
        )}
        {hasHistory && (
          <Button
            onClick={handleClearHistory}
            disabled={clearingHistory}
            variant="outline"
            className="w-full justify-start gap-2 text-sm text-[#F59E0B] border-[#F59E0B]/30 hover:bg-[#F59E0B]/10"
          >
            {clearingHistory ? <Loader2 className="h-4 w-4 animate-spin" /> : <History className="h-4 w-4" />}
            {clearingHistory ? 'Clearing...' : 'Clear Analysis History'}
          </Button>
        )}
        <Button
          onClick={handleClearData}
          disabled={clearingData}
          variant="outline"
          className="w-full justify-start gap-2 text-sm text-[#EF4444] border-[#EF4444]/30 hover:bg-[#EF4444]/10"
        >
          {clearingData ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          {clearingData ? 'Deleting...' : 'Delete All Resume Data'}
        </Button>
      </div>

      {/* Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`flex items-center gap-2 border-t border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] px-5 py-3 ${
              message.type === 'success' ? 'bg-[#10B981]/5' : 'bg-[#EF4444]/5'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
            )}
            <p className={`text-xs ${message.type === 'success' ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
              {message.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
