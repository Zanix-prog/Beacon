import { NextResponse } from 'next/server'
import { appendJSON } from '@/lib/admin/admin-storage'

const RESEND_KEY = process.env.RESEND_API_KEY
const TO_EMAIL = 'arhangamern@gmail.com'

export async function POST(request: Request) {
  try {
    const { title, description, category, email } = await request.json()

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    // Store locally for admin panel
    try {
      appendJSON('admin/bug-reports.json', {
        id: crypto.randomUUID(),
        title,
        description,
        category: category || 'general',
        email: email || null,
        severity: 'unset',
        status: 'open',
        createdAt: new Date().toISOString(),
      })
    } catch {}

    let emailError = null
    if (RESEND_KEY) {
      const { Resend } = await import('resend')
      const resend = new Resend(RESEND_KEY)
      const { error } = await resend.emails.send({
        from: 'onboarding@resend.dev',
        to: TO_EMAIL,
        replyTo: email || undefined,
        subject: `[Beacon Bug Report] ${category}: ${title}`,
        html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #333EA9, #4A56C9); padding: 24px 32px; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 20px;">🐛 Bug Report</h1>
          </div>
          <div style="background: #f8fafc; padding: 32px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 12px; font-size: 13px; color: #64748b; width: 100px;">Category</td>
                <td style="padding: 8px 12px; font-size: 14px; color: #0f172a; font-weight: 600;">${category}</td>
              </tr>
              <tr>
                <td style="padding: 8px 12px; font-size: 13px; color: #64748b;">Title</td>
                <td style="padding: 8px 12px; font-size: 14px; color: #0f172a; font-weight: 600;">${title}</td>
              </tr>
              ${email ? `<tr>
                <td style="padding: 8px 12px; font-size: 13px; color: #64748b;">Reporter</td>
                <td style="padding: 8px 12px; font-size: 14px; color: #0f172a;">${email}</td>
              </tr>` : ''}
            </table>
            <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
              <p style="font-size: 13px; color: #64748b; margin: 0 0 8px 0; font-weight: 600;">Description:</p>
              <p style="font-size: 14px; color: #0f172a; line-height: 1.6; margin: 0; white-space: pre-wrap;">${description.replace(/\n/g, '<br>')}</p>
            </div>
          </div>
          <p style="font-size: 11px; color: #94a3b8; text-align: center; margin-top: 12px;">Sent via Beacon Feedback System</p>
        </div>
      `,
      })

      if (error) {
        emailError = error.message
        console.error('[Bug Report] Resend error:', error)
      }
    }

    if (emailError) {
      return NextResponse.json({ error: emailError }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[Bug Report] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
