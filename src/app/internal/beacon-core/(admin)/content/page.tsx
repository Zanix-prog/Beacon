'use client'

import { useState, useEffect, useCallback } from 'react'
import { PageWrapper, FadeIn } from '../components/admin-animations'

export default function ContentPage() {
  const [announcement, setAnnouncement] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/internal/beacon-core/admin?type=content')
      const data = await res.json()
      if (data.announcement !== undefined) setAnnouncement(data.announcement)
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const save = async () => {
    try {
      await fetch('/api/internal/beacon-core/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'update-content', announcement }),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {}
  }

  return (
    <PageWrapper>
      <FadeIn>
        <div className="section-header">
          <div>
            <h1 className="section-title">Content Management</h1>
            <p className="section-subtitle">Manage homepage content, announcements, and site settings.</p>
          </div>
        </div>
      </FadeIn>

      {loading ? (
        <div className="card"><div className="card-body p-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>Loading...</div></div>
      ) : (
        <div className="space-y-6">
          <FadeIn delay={0.1}>
            <div className="card">
              <div className="card-header">
                <span className="text-sm font-medium text-white">Site Announcement</span>
              </div>
              <div className="card-body">
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>This announcement appears at the top of the site for all users. Leave empty to hide.</p>
                <textarea
                  value={announcement}
                  onChange={e => setAnnouncement(e.target.value)}
                  className="admin-input" style={{ minHeight: 120, resize: 'vertical', marginTop: 12 }}
                  placeholder="Enter announcement text..."
                />
                <div className="flex-between" style={{ marginTop: 16 }}>
                  <button onClick={save} className="admin-btn admin-btn-primary">Save Changes</button>
                  {saved && <span className="text-xs" style={{ color: '#22c55e' }}>Saved successfully</span>}
                </div>
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="stat-grid">
              {[
                { label: 'Landing Page', value: 'Static content', detail: 'Edit in code' },
                { label: 'FAQ', value: 'Static content', detail: 'Edit in code' },
                { label: 'Feature Toggles', value: 'Not configured', detail: 'Add in admin-storage' },
              ].map(s => (
                <div key={s.label} className="stat-card">
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-value" style={{ fontSize: 16 }}>{s.value}</div>
                  <div className="stat-change neutral">{s.detail}</div>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      )}
    </PageWrapper>
  )
}
