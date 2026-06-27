'use client'

import { useState, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, FileText, Image as ImageIcon, AlertCircle, CheckCircle2, Loader2, X, ArrowUpFromLine } from "lucide-react"
import { Button } from "@/components/ui/button"

interface FileUploadAreaProps {
  onFileSelected: (file: File) => void
  isProcessing: boolean
  uploadProgress: string
}

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg']
const MAX_SIZE = 5 * 1024 * 1024 // 5MB

export function FileUploadArea({ onFileSelected, isProcessing, uploadProgress }: FileUploadAreaProps) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type) && !file.name.match(/\.(png|jpg|jpeg)$/i)) {
      return 'Please upload a PNG or JPG screenshot of your resume.'
    }
    if (file.size > MAX_SIZE) {
      return 'File is too large. Maximum size is 5MB.'
    }
    if (file.size === 0) {
      return 'File is empty. Please upload a valid resume.'
    }
    return null
  }

  const handleFile = useCallback((file: File) => {
    setError("")
    const validationError = validateFile(file)
    if (validationError) {
      setError(validationError)
      setSelectedFile(null)
      return
    }
    setSelectedFile(file)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const handleSubmit = () => {
    if (selectedFile) {
      onFileSelected(selectedFile)
    }
  }

  const handleRemove = () => {
    setSelectedFile(null)
    setError("")
    if (inputRef.current) inputRef.current.value = ''
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const getFileIcon = () => <ImageIcon className="h-5 w-5 text-[#3B82F6]" />

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <motion.div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !isProcessing && inputRef.current?.click()}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all ${
          dragActive
            ? 'border-[#333EA9] bg-[#333EA9]/5'
            : error
              ? 'border-[#EF4444]/30 bg-[#EF4444]/5'
              : selectedFile
                ? 'border-[#10B981]/30 bg-[#10B981]/5'
                : 'border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] hover:border-[#333EA9]/30 hover:bg-[#333EA9]/5'
        }`}
        whileHover={{ scale: dragActive ? 1 : 1.005 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg"
          onChange={handleInputChange}
          className="hidden"
          disabled={isProcessing}
        />

        {!selectedFile ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center"
          >
            <motion.div
              animate={dragActive ? { y: -5, scale: 1.1 } : { y: 0, scale: 1 }}
              className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#333EA9]/10 to-[#99B4E4]/10 mb-4"
            >
              <ArrowUpFromLine className={`h-6 w-6 text-[#333EA9] ${dragActive ? 'animate-bounce' : ''}`} />
            </motion.div>
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              {dragActive ? 'Drop your resume here' : 'Upload Your Resume'}
            </h3>
            <p className="mt-1 text-sm text-[#64748B]">
              Drag & drop or click to browse
            </p>
            <div className="mt-4 flex items-center gap-4 text-xs text-[#94A3B8]">
              <span>PNG, JPG</span>
              <span className="h-1 w-1 rounded-full bg-[#94A3B8]" />
              <span>Max 5MB</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#10B981]/10 mb-4">
              {getFileIcon()}
            </div>
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{selectedFile.name}</h3>
            <p className="mt-1 text-sm text-[#64748B]">{formatSize(selectedFile.size)}</p>

            <div className="mt-5 flex items-center gap-3">
              <Button
                onClick={(e) => { e.stopPropagation(); handleSubmit() }}
                disabled={isProcessing}
                variant="shader" className="gap-2"
              >
                {isProcessing ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing...</>
                ) : (
                  <><Upload className="h-4 w-4" /> Analyze Resume</>
                )}
              </Button>
              <Button
                onClick={(e) => { e.stopPropagation(); handleRemove() }}
                variant="outline"
                size="icon"
                disabled={isProcessing}
                className="h-9 w-9"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Processing State */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-3 rounded-xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A] px-5 py-4"
          >
            <div className="relative flex h-10 w-10 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-[#333EA9]" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                {uploadProgress || 'Processing your resume...'}
              </p>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9] dark:bg-[#1E293B]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#333EA9] to-[#99B4E4]"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 15, ease: 'easeInOut' }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-2 rounded-lg bg-[#EF4444]/10 px-4 py-3"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
            <div>
              <p className="text-sm font-medium text-[#EF4444]">Invalid file</p>
              <p className="text-xs text-[#EF4444]/80">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
