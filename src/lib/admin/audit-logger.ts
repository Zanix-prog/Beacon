import { recordEvent, queryEvents } from './event-system'
import type { EventType, Severity, SystemEvent } from './types'

export type AuditAction = EventType

export interface AuditEntry {
  id: string
  timestamp: string
  action: EventType
  actorId: string
  actorEmail: string
  ip?: string
  resource?: string
  details?: string
  metadata?: Record<string, any>
}

export function logAudit(entry: Omit<AuditEntry, 'id' | 'timestamp'>) {
  recordEvent({
    type: entry.action,
    actorId: entry.actorId || 'system',
    actorEmail: entry.actorEmail || 'system',
    resourceType: entry.resource ? entry.resource.split('/')[0] : null,
    resourceId: entry.resource || null,
    severity: getSeverityForAction(entry.action),
    ip: entry.ip || null,
    userAgent: null,
    metadata: entry.metadata || { details: entry.details },
    before: null,
    after: null,
  })
}

export function getAuditLogs(options?: {
  limit?: number
  offset?: number
  action?: AuditAction
  actorId?: string
  since?: string
}): { logs: AuditEntry[]; total: number } {
  const result = queryEvents({
    types: options?.action ? [options.action] : undefined,
    actorId: options?.actorId,
    since: options?.since ? new Date(options.since).getTime() : undefined,
    limit: options?.limit || 50,
    offset: options?.offset || 0,
  })

  return {
    logs: result.events.map(e => ({
      id: e.id,
      timestamp: new Date(e.timestamp).toISOString(),
      action: e.type,
      actorId: e.actorId || '',
      actorEmail: e.actorEmail || '',
      ip: e.ip || undefined,
      resource: e.resourceId || undefined,
      details: (e.metadata?.details as string) || e.type,
      metadata: e.metadata,
    })),
    total: result.total,
  }
}

export function logSecurityEvent(type: EventType, details: string, ip?: string) {
  logAudit({
    action: type,
    actorId: 'system',
    actorEmail: 'system',
    ip,
    details,
    metadata: { category: 'security' },
  })
}

function getSeverityForAction(action: EventType): Severity {
  if (action.includes('failed') || action.includes('anomaly')) return 'high'
  if (action.includes('deleted') || action.includes('suspended')) return 'high'
  if (action.includes('rate_limit')) return 'medium'
  if (action.includes('login') || action.includes('logout')) return 'info'
  if (action.includes('created') || action.includes('updated')) return 'low'
  return 'info'
}
