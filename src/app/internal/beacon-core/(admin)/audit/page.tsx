'use client'

import { useState, useEffect, useCallback } from 'react'
import { PageWrapper, FadeIn } from '../components/admin-animations'
import type { SystemEvent, Severity } from '@/lib/admin/types'

const SEVERITY_COLORS: Record<Severity, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#3b82f6',
  info: '#8b949e',
}

export default function AuditPage() {
  const [events, setEvents] = useState<SystemEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [severityFilter, setSeverityFilter] = useState('')
  const [timeRange, setTimeRange] = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ type: 'audit-logs', limit: '200' })
      if (search) params.set('search', search)
      const res = await fetch(`/api/internal/beacon-core/admin?${params}`)
      const data = await res.json()
      if (data.logs) { setEvents(data.logs); setTotal(data.total || data.logs.length) }
    } catch {}
    setLoading(false)
  }, [search])

  useEffect(() => { load() }, [load])

  // Client-side filtering
  const filtered = events.filter(e => {
    if (typeFilter && e.type !== typeFilter) return false
    if (severityFilter && e.severity !== severityFilter) return false
    if (timeRange === '24h' && e.timestamp < Date.now() - 86400000) return false
    if (timeRange === '7d' && e.timestamp < Date.now() - 604800000) return false
    return true
  })

  // Get unique event types for filter
  const eventTypes = [...new Set(events.map(e => e.type))]

  return (
    <PageWrapper>
      <FadeIn>
        <div className="flex-between" style={{ marginBottom: 28 }}>
          <div>
            <h1 className="section-title">Event Explorer</h1>
            <p className="section-subtitle">{total} total events · {events.filter(e => e.timestamp > Date.now() - 86400000).length} in last 24h</p>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-body" style={{ padding: '16px 20px' }}>
            <div className="flex-center" style={{ flexWrap: 'wrap', gap: 10 }}>
              <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search events by actor, type, resource..."
                />
              </div>

              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
                className="admin-input" style={{ width: 'auto', minWidth: 140, padding: '7px 12px' }}
              >
                <option value="">All types</option>
                {eventTypes.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>

              <select
                value={severityFilter}
                onChange={e => setSeverityFilter(e.target.value)}
                className="admin-input" style={{ width: 'auto', minWidth: 120, padding: '7px 12px' }}
              >
                <option value="">All severity</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="info">Info</option>
              </select>

              <select
                value={timeRange}
                onChange={e => setTimeRange(e.target.value)}
                className="admin-input" style={{ width: 'auto', minWidth: 120, padding: '7px 12px' }}
              >
                <option value="all">All time</option>
                <option value="24h">Last 24h</option>
                <option value="7d">Last 7 days</option>
              </select>
            </div>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.15}>
        <div className="card">
          <div className="card-body p-0 overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>Loading event stream...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state"><p>No events match your filters</p></div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 160 }}>Timestamp</th>
                    <th style={{ width: 100 }}>Severity</th>
                    <th style={{ width: 200 }}>Type</th>
                    <th style={{ width: 180 }}>Actor</th>
                    <th>Resource</th>
                    <th>Details</th>
                    <th style={{ width: 120 }}>IP</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((e, i) => (
                    <tr key={e.id} style={{ animation: `fadeSlideIn 0.25s ${i * 0.015}s both` }}>
                      <td className="text-xs" style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {new Date(e.timestamp).toLocaleString()}
                      </td>
                      <td>
                        <span className="flex-center" style={{ gap: 5 }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: SEVERITY_COLORS[e.severity] || SEVERITY_COLORS.info, boxShadow: `0 0 6px ${SEVERITY_COLORS[e.severity] || SEVERITY_COLORS.info}40`, flexShrink: 0 }} />
                          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{e.severity}</span>
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-blue">{e.type}</span>
                      </td>
                      <td className="text-xs" style={{ color: 'var(--text-secondary)' }}>{e.actorEmail || 'system'}</td>
                      <td className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {e.resourceId ? (
                          <span style={{ fontFamily: 'monospace', fontSize: 10 }}>{e.resourceId.slice(0, 12)}...</span>
                        ) : '—'}
                      </td>
                      <td className="text-xs" style={{ color: 'var(--text-secondary)', maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {(e.metadata?.details as string) || e.type}
                      </td>
                      <td className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{e.ip || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {filtered.length > 0 && (
            <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text-secondary)' }}>
              Showing {filtered.length} of {total} events
            </div>
          )}
        </div>
      </FadeIn>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        select.admin-input { cursor: pointer; appearance: auto; }
      `}</style>
    </PageWrapper>
  )
}
