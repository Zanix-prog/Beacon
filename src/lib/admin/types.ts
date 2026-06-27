export type EventType =
  | 'user.signup'
  | 'user.login'
  | 'user.login.failed'
  | 'user.logout'
  | 'user.suspended'
  | 'user.reinstated'
  | 'user.deleted'
  | 'user.role_changed'
  | 'admin.login'
  | 'admin.logout'
  | 'admin.action'
  | 'bug.reported'
  | 'bug.status_changed'
  | 'bug.assigned'
  | 'bug.severity_changed'
  | 'content.updated'
  | 'system.health_check'
  | 'system.rate_limit'
  | 'system.anomaly'
  | 'resume.analyzed'
  | 'roadmap.created'
  | 'goal.created'
  | 'goal.completed'
  | 'onboarding.completed'
  | 'page.view'
  | 'heartbeat'
  | 'simulator.used'
  | 'roadmap.generated'
  | 'career.clicked'
  | 'roadmap.saved'

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'

export type BugStatus = 'open' | 'investigating' | 'in_progress' | 'fixed' | 'closed'

export type AdminRole = 'user' | 'admin' | 'superadmin'

export interface SystemEvent {
  id: string
  type: EventType
  timestamp: number
  actorId: string | null
  actorEmail: string | null
  resourceType: string | null
  resourceId: string | null
  severity: Severity
  ip: string | null
  userAgent: string | null
  metadata: Record<string, unknown>
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
}

export interface UserProfile {
  id: string
  email: string
  full_name: string | null
  username: string | null
  role: AdminRole
  is_admin: boolean
  is_suspended: boolean
  created_at: string
  last_active: string | null
  metadata: Record<string, unknown>
}

export interface BugReport {
  id: string
  title: string
  description: string
  category: string
  severity: Severity
  status: BugStatus
  assignedTo: string | null
  reporterEmail: string | null
  tags: string[]
  createdAt: string
  updatedAt: string
  eventIds: string[]
}

export interface SystemMetrics {
  uptime: string
  totalRequests: number
  errorCount: number
  avgLatency: number
  lastHeartbeat: string | null
  services: Record<string, { status: 'ok' | 'degraded' | 'down'; lastCheck: string }>
}

export interface AnomalyRule {
  id: string
  name: string
  description: string
  type: 'threshold' | 'pattern' | 'rate'
  config: Record<string, unknown>
  severity: Severity
  enabled: boolean
}
