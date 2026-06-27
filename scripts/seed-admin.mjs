#!/usr/bin/env node

/**
 * seed-admin.mjs
 *
 * One-time seed script to grant admin privileges to a user.
 * Run this from the terminal -- this is the ONLY way to create an admin.
 * There is no HTTP endpoint, no bootstrap UI, no self-service admin creation.
 *
 * Usage:
 *   node scripts/seed-admin.mjs <email> [supabase-user-id]
 *
 * Examples:
 *   node scripts/seed-admin.mjs arhangamern@gmail.com
 *   node scripts/seed-admin.mjs arhangamern@gmail.com a1b2c3d4-...-uuid
 *
 * If you don't know your Supabase user ID:
 *   1. Log into the app
 *   2. Open browser console (F12)
 *   3. Run: fetch('/api/auth/me').then(r => r.json()).then(d => console.log(d.user?.id))
 *   4. Pass that UUID as the second argument
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '..', '.beacon-data')
const PROFILES_PATH = path.join(DATA_DIR, 'profiles.json')
const USERS_PATH = path.join(DATA_DIR, 'users.json')

function readJSON(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8')
      return raw.trim() ? JSON.parse(raw) : fallback
    }
  } catch (e) {
    console.error(`  Warning: Could not read ${path.basename(filePath)}:`, e.message)
  }
  return fallback
}

function writeJSON(filePath, data) {
  const dir = path.dirname(filePath)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
}

// ── Main ──

const email = process.argv[2]?.toLowerCase().trim()
const explicitUserId = process.argv[3]?.trim()

if (!email) {
  console.error('')
  console.error('  Usage: node scripts/seed-admin.mjs <email> [supabase-user-id]')
  console.error('')
  console.error('  Example: node scripts/seed-admin.mjs arhangamern@gmail.com')
  console.error('')
  process.exit(1)
}

console.log(`\n  Seeding admin privileges for: ${email}\n`)

let profiles = readJSON(PROFILES_PATH, {})

// ── Approach 1: Explicit Supabase UUID provided ──
if (explicitUserId) {
  profiles[explicitUserId] = {
    id: explicitUserId,
    email: email,
    full_name: email.split('@')[0],
    is_admin: true,
    admin_role: 'superadmin',
    admin_added_by: 'seed-script',
    admin_added_at: new Date().toISOString(),
    admin_trusted: true,
  }
  writeJSON(PROFILES_PATH, profiles)
  console.log(`  ✓ Admin granted with provided Supabase user ID`)
  console.log(`  ✓ You can now access /internal/beacon-core\n`)
  process.exit(0)
}

// ── Approach 2: Check existing profiles.json by email ──
const existingByEmail = Object.entries(profiles).find(
  ([_, p]) => p.email?.toLowerCase() === email
)

if (existingByEmail) {
  const [userId, profile] = existingByEmail
  profile.is_admin = true
  profile.admin_role = 'superadmin'
  profile.admin_added_by = 'seed-script'
  profile.admin_added_at = new Date().toISOString()
  profile.admin_trusted = true
  writeJSON(PROFILES_PATH, profiles)
  console.log(`  ✓ Found existing profile for ${email} (ID: ${userId})`)
  console.log(`  ✓ Admin privileges granted\n`)
  process.exit(0)
}

// ── Approach 3: Try querying Supabase profiles table ──
console.log('  Checking Supabase profiles table...')

// Load env vars from .env.local
function loadEnvVars() {
  const envPath = path.resolve(__dirname, '..', '.env.local')
  try {
    const content = fs.readFileSync(envPath, 'utf-8')
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIdx = trimmed.indexOf('=')
      if (eqIdx === -1) continue
      const key = trimmed.slice(0, eqIdx).trim()
      const value = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
      if (!process.env[key]) process.env[key] = value
    }
  } catch {}
}

loadEnvVars()

async function trySupabaseLookup() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !anonKey) {
    console.log('  (no Supabase env vars available, skipping)')
    return null
  }

  try {
    // Try REST API to query profiles table
    const url = `${supabaseUrl}/rest/v1/profiles?email=eq.${encodeURIComponent(email)}&select=id,email`
    const res = await fetch(url, {
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`,
      },
    })

    if (!res.ok) return null

    const rows = await res.json()
    if (rows && rows.length > 0) {
      return rows[0].id
    }
  } catch {
    // Silently fail
  }
  return null
}

const supabaseId = await trySupabaseLookup().catch(() => null)

if (supabaseId) {
  profiles[supabaseId] = {
    id: supabaseId,
    email: email,
    full_name: email.split('@')[0],
    is_admin: true,
    admin_role: 'superadmin',
    admin_added_by: 'seed-script',
    admin_added_at: new Date().toISOString(),
    admin_trusted: true,
  }
  writeJSON(PROFILES_PATH, profiles)
  console.log(`  ✓ Found user in Supabase profiles table (ID: ${supabaseId})`)
  console.log(`  ✓ Admin privileges granted\n`)
  process.exit(0)
}

// ── Approach 4: Check local users.json ──
const users = readJSON(USERS_PATH, {})
const userEntry = Object.entries(users).find(
  ([_, u]) => u.email?.toLowerCase() === email
)

if (userEntry) {
  console.log(`  ⚠ Found in users.json but this is likely the wrong ID.`)
  console.log(`  ⚠ Supabase Auth uses a different user ID (UUID format).`)
  console.log('')
}

// ── Failed ──
console.error(`  ✘ Could not determine your Supabase user ID.\n`)
console.error(`  To fix this:\n`)
console.error(`  1. Log into the app in your browser`)
console.error(`  2. Open the console (F12)`)
console.error(`  3. Run this command:`)
console.error(`     fetch('/api/auth/me').then(r => r.json()).then(d => console.log(d.user?.id))`)
console.error(`  4. Copy the UUID that appears`)
console.error(`  5. Run the seed script again with the UUID:`)
console.error(`     node scripts/seed-admin.mjs ${email} <paste-uuid-here>\n`)
process.exit(1)
