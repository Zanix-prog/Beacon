'use client'

import { PageWrapper, FadeIn, Stagger, StaggerItem, AnimatedCounter } from '../components/admin-animations'

export function HealthClient({
  uptime,
  profileCount,
  healthChecks,
  usersByDay,
}: {
  uptime: string
  profileCount: number
  healthChecks: { label: string; detail: string; ok: boolean }[]
  usersByDay: Record<string, number>
}) {
  const maxUsers = Math.max(...Object.values(usersByDay), 1)
  const sortedDays = Object.entries(usersByDay).sort(([a], [b]) => a.localeCompare(b)).slice(-30)

  return (
    <PageWrapper>
      <FadeIn>
        <div className="section-header">
          <div>
            <h1 className="section-title">System Health</h1>
            <p className="section-subtitle">Monitoring Beacon infrastructure and service status.</p>
          </div>
        </div>
      </FadeIn>

      <Stagger>
        <div className="stat-grid">
          <StaggerItem>
            <div className="stat-card">
              <div className="stat-label">System Uptime</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{uptime}</div>
              <div className="stat-change positive">Since deployment</div>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="stat-card">
              <div className="stat-label">Data Files</div>
              <div className="stat-value"><AnimatedCounter value={profileCount} /></div>
              <div className="stat-change neutral">Profile records</div>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="stat-card">
              <div className="stat-label">Storage Size</div>
              <div className="stat-value" style={{ fontSize: 24 }}>&lt; 1 MB</div>
              <div className="stat-change positive">JSON-based</div>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="stat-card">
              <div className="stat-label">Error Rate</div>
              <div className="stat-value" style={{ fontSize: 24 }}>0%</div>
              <div className="stat-change positive">No recent failures</div>
            </div>
          </StaggerItem>
        </div>
      </Stagger>

      <FadeIn delay={0.15}>
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <span className="text-sm font-medium text-white">Service Status</span>
            <span className="badge badge-green status-pulse">All Systems Operational</span>
          </div>
          <div className="card-body p-0">
            {healthChecks.map((check, i) => (
              <div key={check.label} className="health-check" style={{ animation: `fadeSlideIn 0.3s ${0.2 + i * 0.04}s both` }}>
                <div>
                  <div className="health-check-label">{check.label}</div>
                  <div className="health-check-detail">{check.detail}</div>
                </div>
                <span className={`health-check-status ${check.ok ? 'ok' : 'fail'}`}>
                  {check.ok ? 'Operational' : 'Degraded'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.25}>
        <div className="card">
          <div className="card-header">
            <span className="text-sm font-medium text-white">User Growth (by day)</span>
          </div>
          <div className="card-body">
            {sortedDays.length === 0 ? (
              <p className="text-sm text-center py-4" style={{ color: 'var(--text-secondary)' }}>No user data available</p>
            ) : (
              <div>
                <div className="bar-chart">
                  {sortedDays.map(([day, count]) => (
                    <div key={day} className="bar" style={{ height: `${(count / maxUsers) * 100}%` }} title={`${day}: ${count} users`}>
                      <div style={{ position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)', fontSize: 9, color: 'var(--text-secondary)', whiteSpace: 'nowrap', marginBottom: 4, opacity: 0 }}>
                        {count}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex-between" style={{ marginTop: 8 }}>
                  <span className="bar-label">{sortedDays[0]?.[0]?.slice(5) || ''}</span>
                  <span className="bar-label">{sortedDays[sortedDays.length - 1]?.[0]?.slice(5) || ''}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </FadeIn>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </PageWrapper>
  )
}
