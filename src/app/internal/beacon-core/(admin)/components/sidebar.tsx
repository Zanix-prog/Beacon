'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

const primaryNav = [
  { href: '/internal/beacon-core', label: 'Dashboard', icon: '◈' },
  { href: '/internal/beacon-core/analytics', label: 'Analytics', icon: '◉' },
  { href: '/internal/beacon-core/users', label: 'Users', icon: '◎' },
  { href: '/internal/beacon-core/bugs', label: 'Bug Reports', icon: '◉' },
  { href: '/internal/beacon-core/security', label: 'Security', icon: '⬟' },
]

const secondaryNav = [
  { href: '/internal/beacon-core/audit', label: 'Audit Log', icon: '≡' },
  { href: '/internal/beacon-core/health', label: 'System Health', icon: '◉' },
  { href: '/internal/beacon-core/content', label: 'Content', icon: '◇' },
]

export function Sidebar({ role, email }: { role: string; email: string }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const closeMobile = () => setMobileOpen(false)

  return (
    <>
      {/* Mobile hamburger — visible below 768px */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="admin-mobile-toggle"
        aria-label="Toggle sidebar"
        style={{
          position: 'fixed',
          top: 12,
          left: 12,
          zIndex: 55,
          display: 'none',
          width: 36,
          height: 36,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
          border: '1px solid var(--border)',
          background: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
          fontSize: 18,
          cursor: 'pointer',
        }}
      >
        {mobileOpen ? '✕' : '☰'}
      </button>

      {/* Overlay backdrop for mobile */}
      {mobileOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={closeMobile}
          style={{ display: 'none' }}
        />
      )}

      <aside className={`admin-sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <Link href="/internal/beacon-core" className="sidebar-logo">
          <div className="sidebar-logo-icon">B</div>
          <div>
            <div className="sidebar-logo-text">Beacon Core</div>
            <div className="sidebar-logo-sub">Control Panel</div>
          </div>
        </Link>
      </div>

      {/* Home link — back to main app */}
      <div style={{ padding: '4px 12px 0' }}>
        <Link
          href="/dashboard"
          className="sidebar-link home-link"
        >
          <span className="sidebar-link-icon">⌂</span>
          <span>Home</span>
        </Link>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-nav-label">Management</div>
        {primaryNav.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              <span>{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="sidebar-link-active-bg"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 'inherit',
                    background: 'rgba(6, 182, 212, 0.04)',
                    zIndex: -1,
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </Link>
          )
        })}

        <div className="sidebar-nav-label" style={{ marginTop: 12 }}>System</div>
        {secondaryNav.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              <span>{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 'inherit',
                    background: 'rgba(6, 182, 212, 0.04)',
                    zIndex: -1,
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </Link>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {email?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{email}</div>
            <div className="sidebar-user-role">{role}</div>
          </div>
        </div>
      </div>
      </aside>
    </>
  )
}
