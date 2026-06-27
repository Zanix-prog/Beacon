import { NextResponse } from 'next/server'
import { verifyAdminWithUser } from '@/lib/admin/admin-auth'
import { readJSON, writeJSON, appendJSON } from '@/lib/admin/admin-storage'
import { logAudit, getAuditLogs } from '@/lib/admin/audit-logger'
import { getAggregatedMetrics, queryEvents, getUserTimeline } from '@/lib/admin/event-system'
import { applyRateLimit, RATE_LIMITS } from '@/lib/api/rate-limit'
import { adminActionSchema, validateJson } from '@/lib/api/validation'

export async function GET(request: Request) {
  const rateLimitResponse = applyRateLimit(request, RATE_LIMITS.admin)
  if (rateLimitResponse) return rateLimitResponse

  const auth = await verifyAdminWithUser()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')

  switch (type) {
    case 'users': {
      const profiles = readJSON<Record<string, any>>('profiles.json', {})
      const progress = readJSON<Record<string, any>>('progress.json', {})
      const users = Object.entries(profiles).map(([id, p]) => ({
        id,
        email: p.email || 'unknown',
        full_name: p.full_name || '',
        role: p.role || (p.is_admin ? 'admin' : 'user'),
        created_at: p.created_at || null,
        lastActive: progress[id]?.lastActive || null,
        suspended: p.suspended || false,
        is_admin: p.is_admin || false,
      }))
      return NextResponse.json({ users })
    }

    case 'user-timeline': {
      const userId = searchParams.get('userId')
      if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 })
      const result = getUserTimeline(userId, 50)
      return NextResponse.json(result)
    }

    case 'bug-reports': {
      const reports = readJSON<any[]>('admin/bug-reports.json', [])
      return NextResponse.json({ reports })
    }

    case 'audit-logs': {
      const limit = parseInt(searchParams.get('limit') || '200')
      const offset = parseInt(searchParams.get('offset') || '0')
      const action = searchParams.get('action') || undefined
      const q = searchParams.get('search') || undefined
      const result = getAuditLogs({ limit, offset, action: action as any })
      // Apply search filter client-side for now
      let logs = result.logs
      if (q) {
        const lower = q.toLowerCase()
        logs = logs.filter(l =>
          l.actorEmail?.toLowerCase().includes(lower) ||
          l.action?.toLowerCase().includes(lower) ||
          l.resource?.toLowerCase().includes(lower) ||
          l.details?.toLowerCase().includes(lower)
        )
      }
      return NextResponse.json({ logs, total: result.total })
    }

    case 'events': {
      const limit = parseInt(searchParams.get('limit') || '100')
      const type = searchParams.get('type') || undefined
      const result = queryEvents({
        limit,
        types: type ? [type as any] : undefined,
      })
      return NextResponse.json(result)
    }

    case 'metrics': {
      const metrics = getAggregatedMetrics()
      return NextResponse.json(metrics)
    }

    case 'content': {
      const content = readJSON<Record<string, string>>('admin/content.json', {})
      return NextResponse.json({ announcement: content.announcement || '' })
    }

    default:
      return NextResponse.json({ error: 'Unknown type' }, { status: 400 })
  }
}

export async function POST(request: Request) {
  const rateLimitResponse = applyRateLimit(request, RATE_LIMITS.admin)
  if (rateLimitResponse) return rateLimitResponse

  const auth = await verifyAdminWithUser()
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { error: validationError } = validateJson(body, adminActionSchema)
  if (validationError) return validationError
  const { type } = body

  switch (type) {
    case 'suspend': {
      const profiles = readJSON<Record<string, any>>('profiles.json', {})
      if (profiles[body.userId]) {
        const before = { ...profiles[body.userId] }
        profiles[body.userId].suspended = true
        writeJSON('profiles.json', profiles)
        logAudit({
          action: 'user.suspended',
          actorId: auth.userId,
          actorEmail: auth.admin.email,
          resource: body.userId,
          details: 'User suspended by admin',
          metadata: { before: before.suspended, after: true },
        })
        return NextResponse.json({ message: 'User suspended' })
      }
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    case 'unsuspend': {
      const profiles = readJSON<Record<string, any>>('profiles.json', {})
      if (profiles[body.userId]) {
        const before = { ...profiles[body.userId] }
        profiles[body.userId].suspended = false
        writeJSON('profiles.json', profiles)
        logAudit({
          action: 'user.reinstated',
          actorId: auth.userId,
          actorEmail: auth.admin.email,
          resource: body.userId,
          details: 'User reinstated by admin',
          metadata: { before: before.suspended, after: false },
        })
        return NextResponse.json({ message: 'User reinstated' })
      }
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    case 'delete': {
      const profiles = readJSON<Record<string, any>>('profiles.json', {})
      if (profiles[body.userId]) {
        delete profiles[body.userId]
        writeJSON('profiles.json', profiles)
        logAudit({
          action: 'user.deleted',
          actorId: auth.userId,
          actorEmail: auth.admin.email,
          resource: body.userId,
          details: 'User profile deleted by admin',
        })
        return NextResponse.json({ message: 'User deleted' })
      }
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    case 'update-bug': {
      const reports = readJSON<any[]>('admin/bug-reports.json', [])
      const idx = reports.findIndex((r: any) => r.id === body.bugId)
      if (idx >= 0) {
        const before = reports[idx].status
        reports[idx].status = body.status
        reports[idx].updatedAt = new Date().toISOString()
        writeJSON('admin/bug-reports.json', reports)
        logAudit({
          action: 'bug.status_changed',
          actorId: auth.userId,
          actorEmail: auth.admin.email,
          resource: body.bugId,
          details: `Bug marked as ${body.status}`,
          metadata: { before, after: body.status },
        })
        return NextResponse.json({ message: `Bug marked as ${body.status}` })
      }
      return NextResponse.json({ error: 'Bug not found' }, { status: 404 })
    }

    case 'update-bug-severity': {
      const reports = readJSON<any[]>('admin/bug-reports.json', [])
      const idx = reports.findIndex((r: any) => r.id === body.bugId)
      if (idx >= 0) {
        reports[idx].severity = body.severity
        reports[idx].updatedAt = new Date().toISOString()
        writeJSON('admin/bug-reports.json', reports)
        logAudit({
          action: 'bug.severity_changed',
          actorId: auth.userId,
          actorEmail: auth.admin.email,
          resource: body.bugId,
          details: `Severity changed to ${body.severity}`,
        })
        return NextResponse.json({ message: 'Severity updated' })
      }
      return NextResponse.json({ error: 'Bug not found' }, { status: 404 })
    }

    case 'assign-bug': {
      const reports = readJSON<any[]>('admin/bug-reports.json', [])
      const idx = reports.findIndex((r: any) => r.id === body.bugId)
      if (idx >= 0) {
        reports[idx].assignedTo = body.assignedTo || null
        reports[idx].updatedAt = new Date().toISOString()
        writeJSON('admin/bug-reports.json', reports)
        logAudit({
          action: 'bug.assigned',
          actorId: auth.userId,
          actorEmail: auth.admin.email,
          resource: body.bugId,
          details: `Bug assigned to ${body.assignedTo || 'unassigned'}`,
        })
        return NextResponse.json({ message: 'Bug assigned' })
      }
      return NextResponse.json({ error: 'Bug not found' }, { status: 404 })
    }

    case 'add-bug-report': {
      const { title, description, category, email } = body
      const report = {
        id: crypto.randomUUID(),
        title,
        description,
        category: category || 'general',
        email: email || null,
        severity: body.severity || 'low',
        status: 'open',
        assignedTo: null,
        tags: body.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      appendJSON('admin/bug-reports.json', report)
      logAudit({
        action: 'bug.reported',
        actorId: auth.userId,
        actorEmail: auth.admin.email,
        resource: report.id,
        details: `Bug reported: ${title}`,
      })
      return NextResponse.json({ message: 'Bug report recorded', id: report.id })
    }

    case 'update-content': {
      const content = readJSON<Record<string, any>>('admin/content.json', {})
      if (body.announcement !== undefined) content.announcement = body.announcement
      writeJSON('admin/content.json', content)
      logAudit({
        action: 'content.updated',
        actorId: auth.userId,
        actorEmail: auth.admin.email,
        details: 'Site content updated',
      })
      return NextResponse.json({ message: 'Content updated' })
    }

    default:
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  }
}
