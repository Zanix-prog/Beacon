'use client'

import { PageWrapper, FadeIn, Stagger, StaggerItem, AnimatedCounter } from '../components/admin-animations'

export function SecurityClient({
  suspiciousCount,
  failedLogins,
  suspiciousLogs,
  failedLoginLogs,
}: {
  suspiciousCount: number
  failedLogins: number
  suspiciousLogs: any[]
  failedLoginLogs: any[]
}) {
  return (
    <PageWrapper>
      <FadeIn>
        <div className="section-header">
          <div>
            <h1 className="section-title">Security Center</h1>
            <p className="section-subtitle">Monitor threats, suspicious activity, and system integrity.</p>
          </div>
        </div>
      </FadeIn>

      <Stagger>
        <div className="stat-grid">
          <StaggerItem>
            <div className="stat-card">
              <div className="stat-label">Suspicious Events</div>
              <div className="stat-value"><AnimatedCounter value={suspiciousCount} /></div>
              <div className={`stat-change ${suspiciousCount === 0 ? 'positive' : 'negative'}`}>
                {suspiciousCount > 0 ? 'Review recommended' : 'All clear'}
              </div>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="stat-card">
              <div className="stat-label">Failed Logins</div>
              <div className="stat-value"><AnimatedCounter value={failedLogins} /></div>
              <div className={`stat-change ${failedLogins < 10 ? 'positive' : 'negative'}`}>
                Last 50 records shown
              </div>
            </div>
          </StaggerItem>
        </div>
      </Stagger>

      <div className="grid-2">
        <FadeIn delay={0.15}>
          <div className="card">
            <div className="card-header">
              <span className="text-sm font-medium text-white">Suspicious Activity</span>
              <span className={`severity-indicator ${suspiciousCount > 0 ? '' : ''}`}>
                <span className={`severity-dot ${suspiciousCount > 0 ? 'critical' : 'low'}`} />
                {suspiciousCount > 0 ? `${suspiciousCount} events` : 'All clear'}
              </span>
            </div>
            <div className="card-body p-0">
              {suspiciousLogs.length === 0 ? (
                <div className="empty-state py-8"><p>No suspicious activity detected</p></div>
              ) : (
                <div className="activity-list" style={{ padding: '12px 20px' }}>
                  {suspiciousLogs.slice(0, 15).map((entry, i) => (
                    <div key={entry.id} className="activity-item" style={{ animation: `fadeSlideIn 0.3s ${i * 0.03}s both` }}>
                      <div className="activity-dot" style={{ background: '#ef4444' }} />
                      <div>
                        <div className="activity-text">{entry.details || entry.action}</div>
                        <div className="activity-meta">{new Date(entry.timestamp).toLocaleString()}{entry.ip ? ` · ${entry.ip}` : ''}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.25}>
          <div className="card">
            <div className="card-header">
              <span className="text-sm font-medium text-white">Failed Login Attempts</span>
              <span className={`severity-indicator`}>
                <span className={`severity-dot ${failedLogins > 0 ? 'high' : 'low'}`} />
                {failedLogins > 0 ? `${failedLogins} attempts` : 'Clear'}
              </span>
            </div>
            <div className="card-body p-0">
              {failedLoginLogs.length === 0 ? (
                <div className="empty-state py-8"><p>No failed login attempts</p></div>
              ) : (
                <div className="activity-list" style={{ padding: '12px 20px' }}>
                  {failedLoginLogs.slice(0, 15).map((entry, i) => (
                    <div key={entry.id} className="activity-item" style={{ animation: `fadeSlideIn 0.3s ${i * 0.03}s both` }}>
                      <div className="activity-dot" style={{ background: '#f97316' }} />
                      <div>
                        <div className="activity-text">{entry.details || entry.action}</div>
                        <div className="activity-meta">{new Date(entry.timestamp).toLocaleString()}{entry.ip ? ` · ${entry.ip}` : ''}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </FadeIn>
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </PageWrapper>
  )
}
