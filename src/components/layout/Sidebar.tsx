'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  BarChart3,
  BellRing,
  Receipt,
  Settings,
  Zap,
  PowerOff,
} from 'lucide-react'
import { useEnergyStore } from '@/lib/store'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/analytics', label: 'Analytics',  icon: BarChart3 },
  { href: '/alerts',    label: 'Alerts',     icon: BellRing },
  { href: '/billing',   label: 'Billing',    icon: Receipt },
  { href: '/settings',  label: 'Settings',   icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const { relayEnabled, setRelayEnabled, unacknowledgedCount } = useEnergyStore()

  return (
    <aside
      className="relative flex flex-col shrink-0 border-r border-[var(--color-border)] select-none"
      style={{ width: 'var(--sidebar-w)', background: 'var(--color-surface)' }}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--color-border)]">
        <div
          className="flex items-center justify-center w-9 h-9 rounded-lg"
          style={{ background: 'rgba(0,212,255,0.10)', border: '1px solid rgba(0,212,255,0.25)' }}
        >
          <Zap size={18} className="text-[var(--color-cyan)]" />
        </div>
        <div>
          <div className="font-display text-sm font-semibold text-[var(--color-text)]" style={{ fontFamily: 'var(--font-display)' }}>
            EnergyWatch
          </div>
          <div className="text-[10px] text-[var(--color-muted)] tracking-widest uppercase" style={{ fontFamily: 'var(--font-display)' }}>
            Grid Monitor
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href))
          return (
            <Link key={href} href={href} className={`sidebar-link ${active ? 'active' : ''}`}>
              <Icon size={16} />
              <span style={{ fontFamily: 'var(--font-body)' }}>{label}</span>
              {label === 'Alerts' && unacknowledgedCount > 0 && (
                <span
                  className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: 'var(--color-red-glow)', color: 'var(--color-red)', border: '1px solid rgba(255,59,59,0.4)' }}
                >
                  {unacknowledgedCount}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Relay Toggle */}
      <div className="px-5 py-4 border-t border-[var(--color-border)]">
        <div className="text-[10px] uppercase tracking-widest text-[var(--color-muted)] mb-3" style={{ fontFamily: 'var(--font-display)' }}>
          Relay Control
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PowerOff size={14} className={relayEnabled ? 'text-[var(--color-red)]' : 'text-[var(--color-muted)]'} />
            <span className="text-xs" style={{ fontFamily: 'var(--font-body)', color: relayEnabled ? 'var(--color-red)' : 'var(--color-muted)' }}>
              {relayEnabled ? 'CUTOFF ACTIVE' : 'LOAD CONNECTED'}
            </span>
          </div>
          <div className="relay-danger">
            <label className="relay-toggle">
              <input
                type="checkbox"
                checked={relayEnabled}
                onChange={(e) => setRelayEnabled(e.target.checked)}
              />
              <span className="relay-slider" />
            </label>
          </div>
        </div>
        {relayEnabled && (
          <div
            className="mt-2 text-[11px] px-3 py-2 rounded animate-pulse-ring-red"
            style={{ background: 'var(--color-red-glow)', color: 'var(--color-red)', border: '1px solid rgba(255,59,59,0.3)', fontFamily: 'var(--font-display)' }}
          >
            ⚠ Power supply interrupted
          </div>
        )}
      </div>

      {/* Meter ID badge */}
      <div className="px-5 pb-5">
        <div
          className="text-center py-2 rounded"
          style={{ background: 'var(--color-base)', border: '1px solid var(--color-border)', fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--color-muted)' }}
        >
          METER&nbsp;<span className="text-[var(--color-cyan)]">M001</span>
        </div>
      </div>
    </aside>
  )
}
