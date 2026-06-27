import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import fs from 'fs'
import path from 'path'

const DATA_DIR = process.env.VERCEL ? '/tmp/.beacon-data' : path.join(process.cwd(), '.beacon-data')

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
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

export async function getUserId(_request?: Request): Promise<string | null> {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll() {},
        },
      }
    )
    const { data: { user } } = await supabase.auth.getUser()
    return user?.id || null
  } catch {
    return null
  }
}

export async function verifyToken(): Promise<{ id: string; email: string; full_name: string } | null> {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll() {},
        },
      }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const store = readJSON<Record<string, { id: string; email: string; full_name: string }>>('profiles.json', {})
    const profile = store[user.id] || { id: user.id, email: user.email || '', full_name: user.user_metadata?.full_name || '' }

    return { id: user.id, email: profile.email || user.email || '', full_name: profile.full_name }
  } catch {
    return null
  }
}

export function getProgress(userId: string) {
  const store = readJSON<Record<string, any>>('progress.json', {})
  return store[userId] || {}
}

export function updateProgress(userId: string, updates: Record<string, any>) {
  const store = readJSON<Record<string, any>>('progress.json', {})
  store[userId] = { ...(store[userId] || {}), ...updates }
  writeJSON('progress.json', store)
}

export function getProfile(userId: string) {
  const store = readJSON<Record<string, any>>('profiles.json', {})
  return store[userId] || null
}

export function saveProfile(userId: string, data: any) {
  const store = readJSON<Record<string, any>>('profiles.json', {})
  store[userId] = { ...(store[userId] || {}), ...data, id: userId }
  writeJSON('profiles.json', store)
}

export function getRoadmaps(userId: string) {
  const store = readJSON<Record<string, any[]>>('roadmaps.json', {})
  return store[userId] || []
}

export function saveRoadmap(userId: string, roadmap: any) {
  const store = readJSON<Record<string, any[]>>('roadmaps.json', {})
  if (!store[userId]) store[userId] = []
  const idx = store[userId].findIndex((r: any) => r.id === roadmap.id)
  if (idx >= 0) store[userId][idx] = roadmap
  else store[userId].push(roadmap)
  writeJSON('roadmaps.json', store)
}

export function deleteRoadmap(userId: string, roadmapId: string) {
  const store = readJSON<Record<string, any[]>>('roadmaps.json', {})
  if (store[userId]) {
    store[userId] = store[userId].filter((r: any) => r.id !== roadmapId)
    writeJSON('roadmaps.json', store)
  }
}

export function getGoals(userId: string) {
  const store = readJSON<Record<string, any[]>>('goals.json', {})
  return store[userId] || []
}

export function saveGoal(userId: string, goal: any) {
  const store = readJSON<Record<string, any[]>>('goals.json', {})
  if (!store[userId]) store[userId] = []
  const idx = store[userId].findIndex((g: any) => g.id === goal.id)
  if (idx >= 0) store[userId][idx] = goal
  else store[userId].push(goal)
  writeJSON('goals.json', store)
}

export function deleteGoal(userId: string, goalId: string) {
  const store = readJSON<Record<string, any[]>>('goals.json', {})
  if (store[userId]) {
    store[userId] = store[userId].filter((g: any) => g.id !== goalId)
    writeJSON('goals.json', store)
  }
}

export function getBookmarks(userId: string) {
  const store = readJSON<Record<string, any[]>>('bookmarks.json', {})
  return store[userId] || []
}

export function toggleBookmark(userId: string, opportunity: any) {
  const store = readJSON<Record<string, any[]>>('bookmarks.json', {})
  if (!store[userId]) store[userId] = []
  const idx = store[userId].findIndex((b: any) => b.id === opportunity.id)
  if (idx >= 0) store[userId].splice(idx, 1)
  else store[userId].push(opportunity)
  writeJSON('bookmarks.json', store)
  return store[userId]
}

export function clearAllData() {
  if (fs.existsSync(DATA_DIR)) {
    fs.rmSync(DATA_DIR, { recursive: true, force: true })
  }
}
