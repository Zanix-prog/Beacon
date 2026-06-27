'use client'

import { useState, useEffect, useCallback } from 'react'

interface LiveData {
  liveUsers: number
  activeUsers: number
  engagedUsers: number
  activePages: { page: string; count: number }[]
  topFeatures: { label: string; count: number }[]
  engagedEventsCount: number
  recentEvents: {
    id: string
    type: string
    timestamp: number
    sessionId: string
    metadata: Record<string, unknown>
  }[]
}

export function AnalyticsClient({
  initialData,
  refreshInterval,
}: {
  initialData: LiveData
  refreshInterval: number
}) {
  const [data, setData] = useState(initialData)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/analytics/live')
      if (res.ok) {
        const d = await res.json()
        setData(d)
      }
    } catch {}
  }, [])

  useEffect(() => {
    const interval = setInterval(refresh, refreshInterval)
    return () => clearInterval(interval)
  }, [refresh, refreshInterval])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">Live Analytics</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Session-based real-time tracking. Auto-refreshes every {refreshInterval / 1000}s.
        </p>
      </div>

      {/* User metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Live Users"
          value={data.liveUsers}
          subtitle="Unique sessions, last 5 min"
          accent="#333EA9"
        />
        <StatCard
          label="Active Now"
          value={data.activeUsers}
          subtitle="Activity in last 2 min"
          accent={data.activeUsers > 0 ? '#10B981' : '#64748B'}
        />
        <StatCard
          label="Engaged Users"
          value={data.engagedUsers}
          subtitle="Used features today"
          accent={data.engagedUsers > 0 ? '#F59E0B' : '#64748B'}
        />
        <StatCard
          label="Engaged Events"
          value={data.engagedEventsCount}
          subtitle="Simulator, roadmaps, careers"
          accent="#8B5CF6"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Active Pages */}
        <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#64748B]">
            Active Pages
          </h2>
          <div className="space-y-2">
            {data.activePages.length === 0 ? (
              <p className="text-sm text-[#94A3B8]">No page views yet</p>
            ) : (
              data.activePages.map((p) => (
                <div
                  key={p.page}
                  className="flex items-center justify-between rounded-md bg-[#F8FAFC] dark:bg-[#1E293B] px-3 py-2"
                >
                  <span className="text-sm font-medium text-[#0F172A] dark:text-white truncate max-w-[70%]">
                    {p.page}
                  </span>
                  <span className="text-xs font-semibold text-[#333EA9]">{p.count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Features */}
        <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#64748B]">
            Features Used Today
          </h2>
          <div className="space-y-2">
            {data.topFeatures.every(f => f.count === 0) ? (
              <p className="text-sm text-[#94A3B8]">No features used yet</p>
            ) : (
              data.topFeatures.map((f) => (
                <div
                  key={f.label}
                  className="flex items-center justify-between rounded-md bg-[#F8FAFC] dark:bg-[#1E293B] px-3 py-2"
                >
                  <span className="text-sm text-[#0F172A] dark:text-white">{f.label}</span>
                  <span className="text-xs font-semibold text-[#64748B]">{f.count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Funnel - Simulator to Roadmap */}
      <FunnelSection data={data} />

      {/* Recent Events */}
      <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] p-5">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#64748B]">
          Recent Events
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] text-left text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="pb-2 pr-4">Time</th>
                <th className="pb-2 pr-4">Type</th>
                <th className="pb-2 pr-4">Session</th>
                <th className="pb-2 pr-4">Detail</th>
              </tr>
            </thead>
            <tbody>
              {data.recentEvents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="pt-4 text-center text-[#94A3B8]">
                    No events yet. Events appear here as users interact with the site.
                  </td>
                </tr>
              ) : (
                data.recentEvents.map((e) => (
                  <tr key={e.id} className="border-b border-[#F1F5F9] dark:border-[#1E293B]">
                    <td className="py-2 pr-4 text-[#64748B] whitespace-nowrap">
                      {new Date(e.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-2 pr-4">
                      <EventBadge type={e.type} />
                    </td>
                    <td className="py-2 pr-4 text-[#64748B] font-mono text-xs">
                      {e.sessionId.slice(0, 8)}...
                    </td>
                    <td className="py-2 pr-4 text-[#64748B] text-xs max-w-[200px] truncate">
                      {e.metadata?.path
                        ? `Page: ${e.metadata.path}`
                        : e.metadata?.state === 'resume'
                          ? 'Tab resumed'
                          : e.metadata?.t
                            ? 'Heartbeat'
                            : ''}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function FunnelSection({ data }: { data: LiveData }) {
  const simulatorClicks = data.recentEvents.filter(e => e.type === 'simulator.used').length
  const roadmapsGenerated = data.recentEvents.filter(e => e.type === 'roadmap.generated').length
  const roadmapsSaved = data.recentEvents.filter(e => e.type === 'roadmap.saved').length

  const maxVal = Math.max(simulatorClicks, roadmapsGenerated, roadmapsSaved, 1)

  return (
    <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] p-5">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#64748B]">
        Conversion Funnel (Recent)
      </h2>
      <div className="space-y-3">
        <FunnelStep
          label="Simulator Used"
          count={simulatorClicks}
          pct={Math.round((simulatorClicks / maxVal) * 100)}
        />
        <FunnelStep
          label="Roadmap Generated"
          count={roadmapsGenerated}
          pct={Math.round((roadmapsGenerated / Math.max(simulatorClicks, 1)) * 100)}
          parent={simulatorClicks}
        />
        <FunnelStep
          label="Roadmap Saved"
          count={roadmapsSaved}
          pct={Math.round((roadmapsSaved / Math.max(roadmapsGenerated, 1)) * 100)}
          parent={roadmapsGenerated}
        />
      </div>
    </div>
  )
}

function FunnelStep({ label, count, pct, parent }: { label: string; count: number; pct: number; parent?: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="font-medium text-[#0F172A] dark:text-white">{label}</span>
        <span className="text-[#64748B]">
          {count}
          {parent !== undefined && parent > 0 && (
            <span className="ml-1 text-xs">({pct}% of prev)</span>
          )}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-[#F1F5F9] dark:bg-[#1E293B] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background: count > 0 ? '#333EA9' : '#CBD5E1',
          }}
        />
      </div>
    </div>
  )
}

function EventBadge({ type }: { type: string }) {
  const colors: Record<string, string> = {
    'page.view': 'bg-[#F1F5F9] dark:bg-[#1E293B] text-[#64748B]',
    'heartbeat': 'bg-[#ECFDF5] dark:bg-[#0F2921] text-[#10B981]',
    'simulator.used': 'bg-[#EFF6FF] dark:bg-[#0F1B33] text-[#333EA9]',
    'roadmap.generated': 'bg-[#FEF3C7] dark:bg-[#2A2000] text-[#D97706]',
    'roadmap.saved': 'bg-[#F3E8FF] dark:bg-[#1F0033] text-[#8B5CF6]',
    'career.clicked': 'bg-[#FCE7F3] dark:bg-[#33001A] text-[#EC4899]',
  }
  const cls = colors[type] || 'bg-[#F1F5F9] dark:bg-[#1E293B] text-[#64748B]'

  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${cls}`}>
      {type}
    </span>
  )
}

function StatCard({
  label,
  value,
  subtitle,
  accent,
}: {
  label: string
  value: string | number
  subtitle: string
  accent: string
}) {
  return (
    <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A] p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{label}</p>
      <p className="mt-1 text-3xl font-bold" style={{ color: accent }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
      <p className="mt-1 text-xs text-[#94A3B8]">{subtitle}</p>
    </div>
  )
}
