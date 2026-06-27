import fs from 'fs'
import path from 'path'

const DATA_DIR = process.env.VERCEL ? '/tmp/.beacon-data' : path.join(process.cwd(), '.beacon-data')

interface ResumeSettings {
  groq_api_key_encrypted?: string
  groq_key_status?: 'connected' | 'disconnected'
  groq_key_connected_at?: string
}

interface ResumeAnalysis {
  id: string
  filename: string
  original_name: string
  analyzed_at: string
  file_type: string
  ats_score: number
  analysis: Record<string, any>
}

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
}

function readJSON<T>(filename: string, fallback: T): T {
  ensureDir()
  const filePath = path.join(DATA_DIR, filename)
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
    }
  } catch {}
  return fallback
}

function writeJSON(filename: string, data: any) {
  ensureDir()
  fs.writeFileSync(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2))
}

// ─── Resume Settings (encrypted API key) ───

export function getResumeSettings(userId: string): ResumeSettings {
  const store = readJSON<Record<string, ResumeSettings>>('resume-settings.json', {})
  return store[userId] || {}
}

export function saveResumeSettings(userId: string, settings: Partial<ResumeSettings>) {
  const store = readJSON<Record<string, ResumeSettings>>('resume-settings.json', {})
  store[userId] = { ...(store[userId] || {}), ...settings }
  writeJSON('resume-settings.json', store)
}

export function clearResumeSettings(userId: string) {
  const store = readJSON<Record<string, ResumeSettings>>('resume-settings.json', {})
  delete store[userId]
  writeJSON('resume-settings.json', store)
}

// ─── Resume Analysis History ───

const ANALYSES_DIR = path.join(DATA_DIR, 'resume-analyses')

function ensureAnalysesDir() {
  ensureDir()
  if (!fs.existsSync(ANALYSES_DIR)) {
    fs.mkdirSync(ANALYSES_DIR, { recursive: true })
  }
}

function analysesFilePath(userId: string) {
  ensureAnalysesDir()
  return path.join(ANALYSES_DIR, `${userId}.json`)
}

export function getResumeAnalyses(userId: string): ResumeAnalysis[] {
  ensureAnalysesDir()
  const filePath = analysesFilePath(userId)
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
    }
  } catch {}
  return []
}

export function saveResumeAnalysis(userId: string, analysis: ResumeAnalysis) {
  const analyses = getResumeAnalyses(userId)
  analyses.unshift(analysis)
  // Keep max 20 analyses
  if (analyses.length > 20) {
    analyses.length = 20
  }
  fs.writeFileSync(analysesFilePath(userId), JSON.stringify(analyses, null, 2))
}

export function clearResumeAnalyses(userId: string) {
  const filePath = analysesFilePath(userId)
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
  } catch {}
}

// ─── Temp File Handling ───

const TEMP_DIR = path.join(DATA_DIR, 'temp')

function ensureTempDir() {
  ensureDir()
  if (!fs.existsSync(TEMP_DIR)) {
    fs.mkdirSync(TEMP_DIR, { recursive: true })
  }
}

export function saveTempFile(userId: string, filename: string, buffer: Buffer): string {
  ensureTempDir()
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, '_')
  const filePath = path.join(TEMP_DIR, `${userId}_${Date.now()}_${safe}`)
  fs.writeFileSync(filePath, buffer)
  return filePath
}

export function readTempFile(filePath: string): Buffer | null {
  try {
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath)
    }
  } catch {}
  return null
}

export function deleteTempFile(filePath: string) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
  } catch {}
}

export function cleanupUserTempFiles(userId: string) {
  ensureTempDir()
  try {
    const files = fs.readdirSync(TEMP_DIR)
    for (const file of files) {
      if (file.startsWith(`${userId}_`)) {
        fs.unlinkSync(path.join(TEMP_DIR, file))
      }
    }
  } catch {}
}
