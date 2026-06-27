'use client'

import { useState, useEffect } from 'react'
import { PageWrapper, FadeIn, Stagger, StaggerItem, AnimatedCounter } from './components/admin-animations'
import Link from 'next/link'

interface Metrics {
  totalEvents: number
  events24h: number
  activeUsers24h: number
  signups24h: number
  signups7d: number
  errors24h: number
  bugReports24h: number
  bugResolved24h: number
  adminActions24h: number
  topEventTypes: { type: string; count: number }[]
}

export function DashboardClient({ initialMetrics }: { initialMetrics: Metrics }) {
  const [metrics, setMetrics] = useState<Metrics>(initialMetrics)

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/internal/beacon-core/admin?type=metrics')
        const data = await res.json()
        if (data.totalEvents !== undefined) setMetrics(data)
      } catch {}
    }, 15000)
    return () => clearInterval(interval)
  }, [])

  const statCards = [
    { label: 'Active Users (24h)', value: metrics.activeUsers24h, detail: 'Real unique logins', detailType: metrics.activeUsers24h > 0 ? 'positive' as const : 'neutral' as const },
    { label: 'New Signups (7d)', value: metrics.signups7d, suffix: '', detail: `${metrics.signups24h} in last 24h`, detailType: metrics.signups24h > 0 ? 'positive' as const : 'neutral' as const },
    { label: 'Events (24h)', value: metrics.events24h, detail: `${metrics.totalEvents} total all-time`, detailType: 'neutral' as const },
    { label: 'Errors (24h)', value: metrics.errors24h, detail: metrics.errors24h > 0 ? 'Needs review' : 'All clear', detailType: metrics.errors24h === 0 ? 'positive' as const : 'negative' as const },
    { label: 'Bug Reports (24h)', value: metrics.bugReports24h, detail: `${metrics.bugResolved24h} resolved`, detailType: metrics.bugResolved24h > 0 ? 'positive' as const : 'neutral' as const },
    { label: 'Admin Actions (24h)', value: metrics.adminActions24h, detail: 'All tracked in audit', detailType: 'neutral' as const },
  ]

  return (
    <PageWrapper>
      <FadeIn>
        <div className="flex-between" style={{ marginBottom: 28 }}>
          <div>
            <h1 className="section-title">Dashboard</h1>
            <p className="section-subtitle">Real metrics derived from {metrics.totalEvents} system events · auto-refreshes every 15s</p>
          </div>
          <span className="badge badge-green status-pulse" style={{ gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
            Live
          </span>
        </div>
      </FadeIn>

      <Stagger>
        <div className="stat-grid">
          {statCards.map((stat) => (
            <StaggerItem key={stat.label}>
              <div className="stat-card">
                <div className="stat-label">{stat.label}</div>
                <div className="stat-value">
                  <AnimatedCounter value={stat.value} />
                </div>
                <div className={`stat-change ${stat.detailType}`}>{stat.detail}</div>
              </div>
            </StaggerItem>
          ))}
        </div>
      </Stagger>

      <div className="grid-2">
        <FadeIn delay={0.2}>
          <div className="card">
            <div className="card-header">
              <span className="text-sm font-medium text-white">Top Event Types (24h)</span>
            </div>
            <div className="card-body">
              {metrics.topEventTypes.length === 0 ? (
                <p className="text-sm text-center py-4" style={{ color: 'var(--text-secondary)' }}>No events yet</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {metrics.topEventTypes.map((item) => {
                    const maxCount = metrics.topEventTypes[0]?.count || 1
                    const pct = (item.count / maxCount) * 100
                    return (
                      <div key={item.type}>
                        <div className="flex-between" style={{ marginBottom: 4 }}>
                          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{item.type}</span>
                          <span className="text-xs" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{item.count}</span>
                        </div>
                        <div style={{ height: 6, background: 'rgba(255,255,255,0.04)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: 'var(--gradient-main)', borderRadius: 3, transition: 'width 0.5s ease' }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.3}>
          <div className="card">
            <div className="card-header">
              <span className="text-sm font-medium text-white">Quick Actions</span>
            </div>
            <div className="card-body" style={{ padding: 12 }}>
              {[
                { href: '/internal/beacon-core/users', label: 'User Management', icon: '◎', desc: `${metrics.activeUsers24h} active today` },
                { href: '/internal/beacon-core/bugs', label: 'Bug Reports', icon: '◉', desc: `${metrics.bugReports24h} new in 24h` },
                { href: '/internal/beacon-core/audit', label: 'Event Explorer', icon: '≡', desc: `${metrics.events24h} events in 24h` },
                { href: '/internal/beacon-core/security', label: 'Security Center', icon: '⬟', desc: `${metrics.errors24h} events need review` },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/[0.02] transition-all text-sm group"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span className="text-sm opacity-40 group-hover:opacity-70 transition-opacity w-5 text-center">{item.icon}</span>
                  <div>
                    <span style={{ color: 'var(--text-primary)' }}>{item.label}</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)', display: 'block' }}>{item.desc}</span>
                  </div>
                  <span className="ml-auto text-xs opacity-0 group-hover:opacity-40 transition-opacity">→</span>
                </Link>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .status-pulse { animation: pulse 2s ease-in-out infinite; }
      `}</style>
    </PageWrapper>
  )
}
