import { NextResponse } from 'next/server'
import { getUserId } from '@/lib/supabase/auth-api'
import { saveResumeAnalysis, saveTempFile, deleteTempFile, getResumeSettings } from '@/lib/resume-storage'
import { decrypt } from '@/lib/encryption'
import Groq from 'groq-sdk'
import crypto from 'crypto'
import { applyRateLimit, RATE_LIMITS } from '@/lib/api/rate-limit'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg']
const GROQ_TIMEOUT_MS = 60_000
const VISION_TIMEOUT_MS = 120_000

const PROMPT = `You are a strict ATS system and Senior Hiring Manager with 20+ years of experience across FAANG companies. Analyze the resume against the job description (if provided) and give a harsh, honest, deeply detailed assessment. Be specific and actionable.

Return ONLY valid JSON with this EXACT structure (no markdown, no code blocks, no extra text):
{
  "score": <0-100>,
  "missingKeywords": ["keyword1", "keyword2"],
  "summary": "Your detailed summary following the format below"
}

For the "summary" field, write it with these EXACT sections using line breaks (\\n):

STRENGTHS:
Write 2-3 specific sentences about what's strong in the resume. Mention specific achievements, metrics, or technologies that stand out.

GAPS:
Write 2-3 specific sentences about what's missing or weak relative to the job (or general best practices if no JD). Be brutally honest — what would make a hiring manager pass on this candidate?

QUICK FIXES (1-7 days):
- Specific actionable fix 1 (with exact wording or phrasing suggestion)
- Specific actionable fix 2 (with exact wording or phrasing suggestion)
- Specific actionable fix 3 (with exact wording or phrasing suggestion)
- Specific actionable fix 4 (with exact wording or phrasing suggestion)

MEDIUM-TERM (1-4 weeks):
- Specific medium-term improvement 1 (include what to add or change)
- Specific medium-term improvement 2 (include what to add or change)
- Specific medium-term improvement 3 (include what to add or change)

LONG-TERM (1-6 months):
- Specific long-term goal 1 (what project, certification, or skill to build)
- Specific long-term goal 2 (what project, certification, or skill to build)

RESUME TIP:
One specific formatting or structure suggestion with before/after example.

KEYWORD STRATEGY:
1-2 sentences on which keywords to prioritize adding and where they fit best.

IMPORTANT RULES:
1. The "score" must be a number 0-100 (be harsh — 90+ only for truly exceptional resumes, 70+ is competitive, 50+ is average)
2. Include 5-10 missing keywords in the array — be specific to the role
3. Each section in summary should be separated by actual line breaks
4. Use dashes for bullet points in lists
5. Keep each section concise but actionable
6. If a job description is provided, reference specific requirements from it`

function getFileTypeLabel(filename: string): string {
  const ext = filename.toLowerCase().split('.').pop()
  switch (ext) {
    case 'png': return 'PNG'
    case 'jpg': case 'jpeg': return 'JPEG'
    default: return 'Unknown'
  }
}

export async function POST(request: Request) {
  const rateLimitResponse = applyRateLimit(request, RATE_LIMITS.resume)
  if (rateLimitResponse) return rateLimitResponse

  const userId = await getUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Use per-user encrypted Groq key
  const settings = getResumeSettings(userId)
  if (!settings.groq_api_key_encrypted) {
    return NextResponse.json({
      error: 'No Groq API key configured. Go to settings and add your Groq key (free at console.groq.com).',
    }, { status: 400 })
  }

  let apiKey: string
  try {
    apiKey = decrypt(settings.groq_api_key_encrypted)
  } catch {
    return NextResponse.json({ error: 'Failed to decrypt Groq API key. Please re-enter it.' }, { status: 500 })
  }

  // Parse form
  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 })
  }

  const file = formData.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

  // Only accept images
  const isImage = file.name.toLowerCase().match(/\.(png|jpg|jpeg)$/)
  if (!isImage) {
    return NextResponse.json({ error: 'Please upload a PNG or JPG screenshot of your resume.' }, { status: 400 })
  }
  if (!ALLOWED_TYPES.includes(file.type) && !file.name.match(/\.(png|jpg|jpeg)$/i)) {
    return NextResponse.json({ error: 'Invalid file type. Upload a PNG or JPG.' }, { status: 400 })
  }
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'File too large. Max 5MB.' }, { status: 400 })
  }

  const jobDescription = formData.get('jobDescription') as string || ''

  const arrayBuffer = await file.arrayBuffer()
  const fileBuffer = Buffer.from(arrayBuffer)
  const tempPath = saveTempFile(userId, file.name, fileBuffer)

  try {
    const groq = new Groq({ apiKey })

    // Step 1: OCR — extract text from image using vision model
    const base64Image = fileBuffer.toString('base64')
    const mimeType = file.name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg'

    const ocrCompletion = await groq.chat.completions.create({
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: 'Extract ALL text from this resume image. Return only the extracted text, nothing else. Preserve section headings, bullet points, numbers, and any metrics or dates.' },
          { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64Image}` } },
        ],
      }],
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      temperature: 0.1,
      max_tokens: 4096,
    }, {
      timeout: VISION_TIMEOUT_MS,
      maxRetries: 1,
    })

    const resumeText = ocrCompletion.choices?.[0]?.message?.content?.trim() || ''
    if (!resumeText) {
      throw new Error('Could not extract text from this image. Try a clearer screenshot.')
    }

    // Step 2: Analyze with llama-3.3-70b-versatile
    const truncated = resumeText.slice(0, 15000)
    const jdSection = jobDescription
      ? `\n\nJOB DESCRIPTION:\n${jobDescription.slice(0, 5000)}`
      : ''

    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: `${PROMPT}\n\nRESUME:\n${truncated}${jdSection}` }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      response_format: { type: 'json_object' },
    }, {
      timeout: GROQ_TIMEOUT_MS,
      maxRetries: 1,
    })

    const text = completion.choices?.[0]?.message?.content
    if (!text) throw new Error('Groq returned an empty response')

    // Parse JSON
    let parsed: any
    try {
      parsed = JSON.parse(text)
    } catch {
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[1] || jsonMatch[0])
        } catch {
          throw new Error('Could not parse analysis result. The model returned an unexpected format. Try again.')
        }
      } else {
        throw new Error('Could not parse analysis result. The model returned an unexpected format. Try again.')
      }
    }

    const score = typeof parsed.score === 'number'
      ? Math.min(100, Math.max(0, Math.round(parsed.score))) : 50
    const missingKeywords = Array.isArray(parsed.missingKeywords) ? parsed.missingKeywords : []
    const summary = parsed.summary || 'Analysis completed.'

    const analysisRecord = {
      id: crypto.randomUUID(),
      filename: tempPath.split('_').pop() || file.name,
      original_name: file.name,
      analyzed_at: new Date().toISOString(),
      file_type: getFileTypeLabel(file.name),
      ats_score: score,
      provider: 'groq',
      model: 'llama-3.3-70b-versatile',
      analysis: { score, missingKeywords, summary },
    }
    saveResumeAnalysis(userId, analysisRecord)
    deleteTempFile(tempPath)

    return NextResponse.json({
      success: true,
      analysis: {
        ats_score: score,
        missingKeywords,
        summary,
      },
      id: analysisRecord.id,
      analyzed_at: analysisRecord.analyzed_at,
      provider: 'groq',
    })
  } catch (error: any) {
    deleteTempFile(tempPath)
    console.error('[Resume Groq] error:', error.message)

    if (error.status === 429) {
      return NextResponse.json({ error: 'Groq rate limit hit. Wait a moment and try again.' }, { status: 429 })
    }
    if (error.status === 401 || error.status === 403) {
      return NextResponse.json({ error: 'Invalid Groq API key. Check your key in settings.' }, { status: 400 })
    }

    return NextResponse.json({ error: error.message || 'Analysis failed' }, { status: 500 })
  }
}
