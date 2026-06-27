'use client'

import { useState, useEffect, useCallback } from 'react'
import { PageWrapper, FadeIn, Stagger, StaggerItem, AnimatedCounter } from '../components/admin-animations'

const STATUS_FLOW = ['open', 'investigating', 'in_progress', 'fixed', 'closed'] as const

const STATUS_COLORS: Record<string, string> = {
  open: 'badge-red',
  investigating: 'badge-yellow',
  in_progress: 'badge-blue',
  fixed: 'badge-green',
  closed: 'badge-gray',
}

const SEVERITY_ORDER: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, info: 4 }

export default function BugsPage() {
  const [bugs, setBugs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<any | null>(null)
  const [view, setView] = useState<'list' | 'pipeline'>('list')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/internal/beacon-core/admin?type=bug-reports')
      const data = await res.json()
      if (data.reports) setBugs(data.reports.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const updateStatus = async (id: string, status: string) => {
    try {
      await fetch('/api/internal/beacon-core/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'update-bug', bugId: id, status }),
      })
      load()
    } catch {}
  }

  const updateSeverity = async (id: string, severity: string) => {
    try {
      await fetch('/api/internal/beacon-core/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'update-bug-severity', bugId: id, severity }),
      })
      load()
    } catch {}
  }

  const severityClass = (s: string) => {
    if (s === 'critical') return 'badge-red'
    if (s === 'high') return 'badge-red'
    if (s === 'medium') return 'badge-yellow'
    if (s === 'low') return 'badge-blue'
    return 'badge-gray'
  }

  const openCount = bugs.filter(b => b.status === 'open').length
  const investigatingCount = bugs.filter(b => b.status === 'investigating').length
  const resolvedCount = bugs.filter(b => b.status === 'fixed' || b.status === 'closed').length
  const criticalCount = bugs.filter(b => b.severity === 'critical' || b.severity === 'high').length

  // Pipeline view: group by status
  const pipeline = STATUS_FLOW.map(status => ({
    status,
    bugs: bugs.filter(b => b.status === status).sort((a: any, b: any) => (SEVERITY_ORDER[a.severity] ?? 99) - (SEVERITY_ORDER[b.severity] ?? 99)),
  }))

  return (
    <PageWrapper>
      <FadeIn>
        <div className="flex-between" style={{ marginBottom: 24 }}>
          <div>
            <h1 className="section-title">Bug Reports</h1>
            <p className="section-subtitle">
              {bugs.length} total · {openCount} open · {investigatingCount} investigating · {resolvedCount} resolved · {criticalCount} critical
            </p>
          </div>
          <div className="tabs">
            <button className={`tab ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}>List</button>
            <button className={`tab ${view === 'pipeline' ? 'active' : ''}`} onClick={() => setView('pipeline')}>Pipeline</button>
          </div>
        </div>
      </FadeIn>

      <Stagger>
        <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          <StaggerItem><div className="stat-card"><div className="stat-label">Open</div><div className="stat-value"><AnimatedCounter value={openCount} /></div><div className={`stat-change ${openCount === 0 ? 'positive' : 'negative'}`}>Needs triage</div></div></StaggerItem>
          <StaggerItem><div className="stat-card"><div className="stat-label">Investigating</div><div className="stat-value"><AnimatedCounter value={investigatingCount} /></div><div className="stat-change neutral">In progress</div></div></StaggerItem>
          <StaggerItem><div className="stat-card"><div className="stat-label">Resolved</div><div className="stat-value"><AnimatedCounter value={resolvedCount} /></div><div className="stat-change positive">Fixed or closed</div></div></StaggerItem>
          <StaggerItem><div className="stat-card"><div className="stat-label">Critical/High</div><div className="stat-value"><AnimatedCounter value={criticalCount} /></div><div className={`stat-change ${criticalCount === 0 ? 'positive' : 'negative'}`}>Needs immediate attention</div></div></StaggerItem>
        </div>
      </Stagger>

      {view === 'pipeline' ? (
        <FadeIn delay={0.1}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginTop: 8 }}>
            {pipeline.map(col => (
              <div key={col.status} className="card" style={{ minHeight: 200 }}>
                <div className="card-header" style={{ padding: '10px 14px' }}>
                  <span className="flex-center" style={{ gap: 6 }}>
                    <span className={`badge ${STATUS_COLORS[col.status]}`}>{col.status}</span>
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{col.bugs.length}</span>
                  </span>
                </div>
                <div className="card-body p-0" style={{ maxHeight: 400, overflowY: 'auto' }}>
                  {col.bugs.length === 0 ? (
                    <div style={{ padding: 20, textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>Empty</div>
                  ) : (
                    col.bugs.map(b => (
                      <button
                        key={b.id}
                        onClick={() => setSelected(b)}
                        className="w-full text-left px-3 py-2.5 hover:bg-white/[0.02] transition-colors"
                        style={{ borderBottom: '1px solid var(--border)' }}
                      >
                        <div className="text-xs" style={{ color: 'var(--text-primary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.title}</div>
                        <div className="flex-center" style={{ gap: 4, marginTop: 3 }}>
                          <span className={`badge`} style={{ fontSize: 8, padding: '1px 6px', ...(b.severity === 'critical' ? { background: 'rgba(239,68,68,0.1)', color: '#ef4444' } : b.severity === 'high' ? { background: 'rgba(249,115,22,0.1)', color: '#f97316' } : { background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }) }}>
                            {b.severity}
                          </span>
                          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{new Date(b.createdAt).toLocaleDateString()}</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      ) : (
        <div className="grid-2">
          <FadeIn delay={0.1}>
            <div className="card">
              <div className="card-body p-0" style={{ minHeight: 300, maxHeight: 600, overflowY: 'auto' }}>
                {loading ? (
                  <div className="p-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>Loading...</div>
                ) : bugs.length === 0 ? (
                  <div className="empty-state"><p>No bug reports</p></div>
                ) : (
                  bugs.map(b => (
                    <button
                      key={b.id}
                      onClick={() => setSelected(b)}
                      className={`w-full text-left px-5 py-4 transition-all ${
                        selected?.id === b.id
                          ? 'bg-[rgba(6,182,212,0.04)] border-l-2 border-[var(--accent-1)]'
                          : 'hover:bg-[rgba(255,255,255,0.01)] border-l-2 border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-white truncate" style={{ maxWidth: '65%' }}>{b.title}</span>
                        <span className={`badge ${severityClass(b.severity)}`}>{b.severity}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <span className={`badge ${STATUS_COLORS[b.status]}`} style={{ fontSize: 9 }}>{b.status}</span>
                        <span>·</span>
                        <span>{new Date(b.createdAt).toLocaleDateString()}</span>
                        {b.category && <><span>·</span><span>{b.category}</span></>}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="card">
              {selected ? (
                <div>
                  <div className="card-header">
                    <h3 className="text-sm font-semibold text-white" style={{ maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selected.title}</h3>
                    <div className="flex-center" style={{ gap: 4 }}>
                      <select
                        value={selected.severity}
                        onChange={e => updateSeverity(selected.id, e.target.value)}
                        className="admin-input" style={{ width: 'auto', padding: '4px 8px', fontSize: 10 }}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                  </div>
                  <div className="card-body">
                    <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-sm)', padding: 16, marginBottom: 16 }}>
                      <p className="text-sm" style={{ color: 'var(--text-primary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{selected.description}</p>
                    </div>
                    <hr className="divider-gradient" />
                    <div className="flex-center" style={{ gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                      {STATUS_FLOW.map(status => {
                        const idx = STATUS_FLOW.indexOf(selected.status)
                        const statusIdx = STATUS_FLOW.indexOf(status)
                        const isPast = statusIdx < idx
                        const isCurrent = status === selected.status
                        return (
                          <button
                            key={status}
                            onClick={() => updateStatus(selected.id, status)}
                            className={`admin-btn ${isCurrent ? 'admin-btn-primary' : isPast ? 'admin-btn-ghost' : 'admin-btn-ghost'}`}
                            style={{ fontSize: 10, padding: '4px 10px', opacity: isPast ? 0.5 : 1 }}
                          >
                            {status}
                          </button>
                        )
                      })}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      {[
                        { label: 'Reporter', value: selected.email || 'Anonymous' },
                        { label: 'Category', value: selected.category || 'General' },
                        { label: 'Severity', value: selected.severity || 'Unset' },
                        { label: 'Reported', value: new Date(selected.createdAt).toLocaleString() },
                        { label: 'Status', value: selected.status || 'Open' },
                        { label: 'Updated', value: selected.updatedAt ? new Date(selected.updatedAt).toLocaleString() : '—' },
                      ].map(field => (
                        <div key={field.label}>
                          <div className="bug-detail-label">{field.label}</div>
                          <div className="bug-detail-value">{field.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="empty-state" style={{ minHeight: 300 }}>
                  <p>Select a bug report to view details</p>
                </div>
              )}
            </div>
          </FadeIn>
        </div>
      )}

      <style>{`
        select { cursor: pointer; appearance: auto; }
      `}</style>
    </PageWrapper>
  )
}
