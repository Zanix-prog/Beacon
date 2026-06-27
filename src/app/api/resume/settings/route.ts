import { NextResponse } from 'next/server'
import { getUserId } from '@/lib/supabase/auth-api'
import { getResumeSettings, saveResumeSettings, clearResumeSettings } from '@/lib/resume-storage'
import { encrypt, decrypt } from '@/lib/encryption'

// GET /api/resume/settings — check key status
export async function GET() {
  const userId = await getUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const settings = getResumeSettings(userId)
  const hasKey = !!settings.groq_api_key_encrypted

  // Verify the stored key is still decryptable (encryption key may have changed)
  let keyValid = true
  if (hasKey) {
    try {
      decrypt(settings.groq_api_key_encrypted!)
    } catch {
      keyValid = false
    }
  }

  return NextResponse.json({
    groq: {
      hasKey,
      keyValid,
      connected: settings.groq_key_status === 'connected',
      connectedAt: settings.groq_key_connected_at || null,
    },
  })
}

// POST /api/resume/settings — save encrypted Groq key
export async function POST(request: Request) {
  const userId = await getUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: { apiKey?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { apiKey } = body
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return NextResponse.json({ error: 'API key is required' }, { status: 400 })
  }

  const trimmedKey = apiKey.trim()
  if (trimmedKey.length < 10) {
    return NextResponse.json({ error: 'API key seems too short. Please double-check it.' }, { status: 400 })
  }

  try {
    const encrypted = encrypt(trimmedKey)
    saveResumeSettings(userId, {
      groq_api_key_encrypted: encrypted,
      groq_key_status: 'disconnected',
    })
    return NextResponse.json({ success: true, message: 'Groq API key saved securely' })
  } catch (error) {
    console.error('[Resume Settings] Encryption error:', error)
    return NextResponse.json({ error: 'Failed to save API key securely. Please try again.' }, { status: 500 })
  }
}

// DELETE /api/resume/settings — remove Groq key
export async function DELETE() {
  const userId = await getUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  clearResumeSettings(userId)

  return NextResponse.json({ success: true, message: 'Groq key removed' })
}
