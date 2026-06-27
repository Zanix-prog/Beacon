import fs from 'fs'
import path from 'path'

const DATA_DIR = process.env.VERCEL ? '/tmp/.beacon-data' : path.join(process.cwd(), '.beacon-data')

function ensureDir(subpath: string) {
  const fullPath = path.join(DATA_DIR, subpath)
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true })
  }
}

export function readJSON<T>(filepath: string, fallback: T): T {
  const fullPath = path.join(DATA_DIR, filepath)
  try {
    if (fs.existsSync(fullPath)) {
      const raw = fs.readFileSync(fullPath, 'utf-8')
      return raw.trim() ? JSON.parse(raw) : fallback
    }
  } catch {
    // Corrupted file — reset to fallback
  }
  return fallback
}

export function writeJSON(filepath: string, data: any) {
  const dir = path.dirname(filepath)
  ensureDir(dir)
  fs.writeFileSync(path.join(DATA_DIR, filepath), JSON.stringify(data, null, 2))
}

export function appendJSON<T>(filepath: string, entry: T) {
  const existing = readJSON<T[]>(filepath, [])
  existing.push(entry)
  writeJSON(filepath, existing)
}

export function DATA_PATH(subpath: string): string {
  return path.join(DATA_DIR, subpath)
}
