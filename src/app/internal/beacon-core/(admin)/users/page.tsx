'use client'

import { useState, useEffect, useCallback } from 'react'
import { PageWrapper, FadeIn } from '../components/admin-animations'

const ROLE_COLORS: Record<string, string> = {
  superadmin: 'badge-purple',
  admin: 'badge-blue',
  user: 'badge-gray',
}

export default function UsersPage() {
  const [profiles, setProfiles] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<any | null>(null)
  const [timeline, setTimeline] = useState<any[]>([])
  const [showTimeline, setShowTimeline] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/internal/beacon-core/admin?type=users')
      const data = await res.json()
      if (data.users) setProfiles(data.users)
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleAction = async (userId: string, action: 'suspend' | 'unsuspend' | 'delete') => {
    if (action === 'delete' && !confirm('Permanently delete this user? This cannot be undone.')) return
    try {
      await fetch('/api/internal/beacon-core/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: action, userId }),
      })
      load()
    } catch {}
  }

  const loadTimeline = async (userId: string) => {
    try {
      const res = await fetch(`/api/internal/beacon-core/admin?type=user-timeline&userId=${userId}`)
      const data = await res.json()
      if (data.events) setTimeline(data.events)
    } catch {}
  }

  const handleSelectUser = async (user: any) => {
    setSelectedUser(user)
    setShowTimeline(true)
    await loadTimeline(user.id)
  }

  const filtered = profiles.filter(p =>
    p.email?.toLowerCase().includes(search.toLowerCase()) ||
    p.full_name?.toLowerCase().includes(search.toLowerCase())
  )

  const activeCount = profiles.filter(p => !p.suspended).length
  const suspendedCount = profiles.filter(p => p.suspended).length
  const adminCount = profiles.filter(p => p.is_admin).length

  return (
    <PageWrapper>
      <FadeIn>
        <div className="flex-between" style={{ marginBottom: 24 }}>
          <div>
            <h1 className="section-title">User Management</h1>
            <p className="section-subtitle">{profiles.length} users · {activeCount} active · {suspendedCount} suspended · {adminCount} admins</p>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <div className="flex-center" style={{ marginBottom: 20, gap: 12 }}>
          <div className="search-bar" style={{ flex: 1, maxWidth: 400 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." />
          </div>
          {selectedUser && (
            <button onClick={() => { setShowTimeline(false); setSelectedUser(null) }} className="admin-btn admin-btn-ghost">Clear selection</button>
          )}
        </div>
      </FadeIn>

      <div className="grid-2" style={{ gridTemplateColumns: showTimeline ? '1fr 1fr' : '1fr' }}>
        <FadeIn delay={0.1}>
          <div className="card">
            <div className="card-body p-0 overflow-x-auto" style={{ maxHeight: 600, overflowY: 'auto' }}>
              {loading ? (
                <div className="p-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>Loading users...</div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined</th>
                      <th>Last Active</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p, i) => (
                      <tr
                        key={p.id}
                        style={{ animation: `fadeSlideIn 0.25s ${i * 0.015}s both`, cursor: 'pointer' }}
                        onClick={() => handleSelectUser(p)}
                        className={selectedUser?.id === p.id ? 'selected-row' : ''}
                      >
                        <td className="font-medium">{p.full_name || '—'}</td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{p.email}</td>
                        <td>
                          <span className={`badge ${ROLE_COLORS[p.role] || 'badge-gray'}`}>
                            {p.role || (p.is_admin ? 'admin' : 'user')}
                          </span>
                        </td>
                        <td className="text-xs" style={{ color: 'var(--text-secondary)' }}>{p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}</td>
                        <td className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {p.lastActive ? (
                            <span className="flex-center" style={{ gap: 4 }}>
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: Date.now() - new Date(p.lastActive).getTime() < 86400000 ? '#22c55e' : Date.now() - new Date(p.lastActive).getTime() < 604800000 ? '#eab308' : '#8b949e', display: 'inline-block' }} />
                              {new Date(p.lastActive).toLocaleDateString()}
                            </span>
                          ) : '—'}
                        </td>
                        <td>
                          <span className={`badge ${p.suspended ? 'badge-red' : 'badge-green'}`}>
                            {p.suspended ? 'Suspended' : 'Active'}
                          </span>
                        </td>
                        <td>
                          <div className="btn-group" onClick={e => e.stopPropagation()}>
                            {p.suspended ? (
                              <button onClick={() => handleAction(p.id, 'unsuspend')} className="admin-btn admin-btn-warning" style={{ padding: '4px 10px', fontSize: 10 }}>Reinstate</button>
                            ) : (
                              <button onClick={() => handleAction(p.id, 'suspend')} className="admin-btn admin-btn-warning" style={{ padding: '4px 10px', fontSize: 10 }}>Suspend</button>
                            )}
                            <button onClick={() => handleAction(p.id, 'delete')} className="admin-btn admin-btn-danger" style={{ padding: '4px 10px', fontSize: 10 }}>Del</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr><td colSpan={7} className="text-center py-12" style={{ color: 'var(--text-secondary)' }}>No users found</td></tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </FadeIn>

        {showTimeline && selectedUser && (
          <FadeIn delay={0.1}>
            <div className="card">
              <div className="card-header">
                <div>
                  <span className="text-sm font-medium text-white">{selectedUser.full_name || selectedUser.email}</span>
                  <span className="text-xs" style={{ color: 'var(--text-secondary)', display: 'block', marginTop: 2 }}>{selectedUser.email}</span>
                </div>
                <span className={`badge ${ROLE_COLORS[selectedUser.role] || 'badge-gray'}`}>{selectedUser.role || 'user'}</span>
              </div>
              <div className="card-body p-0" style={{ maxHeight: 500, overflowY: 'auto' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                  <span className="text-xs" style={{ color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Event Timeline</span>
                </div>
                {timeline.length === 0 ? (
                  <div className="empty-state" style={{ padding: 32 }}><p>No events recorded for this user</p></div>
                ) : (
                  <div className="activity-list" style={{ padding: '8px 16px' }}>
                    {timeline.map((e: any, i: number) => (
                      <div key={e.id} className="activity-item" style={{ animation: `fadeSlideIn 0.2s ${i * 0.02}s both` }}>
                        <div className="activity-dot" style={{
                          background: e.severity === 'critical' || e.severity === 'high' ? '#ef4444' :
                                     e.severity === 'medium' ? '#eab308' :
                                     e.type.includes('signup') || e.type.includes('login') ? '#22c55e' : '#06b6d4',
                        }} />
                        <div>
                          <div className="activity-text" style={{ fontSize: 12 }}>{e.metadata?.details || e.type}</div>
                          <div className="activity-meta" style={{ fontSize: 10 }}>
                            {new Date(e.timestamp).toLocaleString()} · {e.type}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </FadeIn>
        )}
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .selected-row td { background: rgba(6, 182, 212, 0.03); }
        .data-table tbody tr:hover td { background: rgba(255, 255, 255, 0.02); cursor: pointer; }
      `}</style>
    </PageWrapper>
  )
}
