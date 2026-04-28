'use client'

import { useState } from 'react'
import { useEnergyStore, type Alert } from '@/lib/store'
import { AlertTriangle, Info, ShieldOff, Hammer, CheckCheck, Filter, CheckCircle2 } from 'lucide-react'

const SEV = {
  critical: { color: 'var(--color-red)',   bg: 'rgba(255,59,59,0.12)',   label: 'CRITICAL' },
  warning:  { color: 'var(--color-amber)', bg: 'rgba(255,184,0,0.10)',   label: 'WARNING'  },
  info:     { color: 'var(--color-cyan)',  bg: 'rgba(0,212,255,0.08)',   label: 'INFO'     },
} as const

const TYPE_ICON = {
  theft:    ShieldOff,
  overload: AlertTriangle,
  tamper:   Hammer,
  normal:   Info,
} as const

export default function AlertsPage() {
  const { alerts, acknowledgeAlert, unacknowledgedCount } = useEnergyStore()
  const [filterSeverity, setFilterSeverity] = useState('all')
  const [filterType, setFilterType] = useState('all')

  const filtered = alerts.filter((a) => {
    const bySev  = filterSeverity === 'all' || a.severity === filterSeverity
    const byType = filterType === 'all' || a.type === filterType
    return bySev && byType
  })

  const FilterPill = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-lg text-[11px] transition-all cursor-pointer capitalize"
      style={{
        fontFamily: 'var(--font-display)',
        background: active ? 'rgba(0,212,255,0.12)' : 'var(--color-surface2)',
        color: active ? 'var(--color-cyan)' : 'var(--color-muted)',
        border: `1px solid ${active ? 'rgba(0,212,255,0.35)' : 'var(--color-border)'}`,
      }}
    >
      {children}
    </button>
  )

  return (
    <div className="flex flex-col gap-5 h-full">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between shrink-0">
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
            Alert Log
          </h1>
          <p style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: 2 }}>
            <span style={{ color: unacknowledgedCount > 0 ? 'var(--color-red)' : 'var(--color-green)' }}>
              {unacknowledgedCount} unacknowledged
            </span>
            &nbsp;·&nbsp;{alerts.length} total events
          </p>
        </div>
        <button
          id="acknowledge-all-btn"
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer"
          style={{ background: 'var(--color-surface2)', border: '1px solid var(--color-border2)', color: 'var(--color-muted)', fontFamily: 'var(--font-display)' }}
          onClick={() => alerts.filter((a) => !a.acknowledged).forEach((a) => acknowledgeAlert(a.id))}
        >
          <CheckCheck size={13} /> Acknowledge All
        </button>
      </div>

      {/* ── Filters ─────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-wrap shrink-0 p-4 rounded-lg" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
        <Filter size={12} style={{ color: 'var(--color-muted)' }} />
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '10px', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginRight: 4 }}>Severity</span>
        {['all', 'critical', 'warning', 'info'].map((s) => (
          <FilterPill key={s} active={filterSeverity === s} onClick={() => setFilterSeverity(s)}>{s}</FilterPill>
        ))}
        <div style={{ width: 1, height: 20, background: 'var(--color-border2)' }} />
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '10px', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginRight: 4 }}>Type</span>
        {['all', 'theft', 'overload', 'tamper'].map((t) => (
          <FilterPill key={t} active={filterType === t} onClick={() => setFilterType(t)}>{t}</FilterPill>
        ))}
        <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--color-muted)' }}>
          {filtered.length} results
        </span>
      </div>

      {/* ── Table ───────────────────────────────────────────────────────── */}
      <div className="card overflow-hidden flex-1 flex flex-col min-h-0">
        {/* thead */}
        <div
          className="grid shrink-0"
          style={{
            gridTemplateColumns: '120px 120px 1fr 140px 90px 70px',
            padding: '10px 20px',
            background: 'var(--color-base)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          {['Severity', 'Type', 'Message', 'Timestamp', 'Status', ''].map((h) => (
            <div key={h} style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)' }}>
              {h}
            </div>
          ))}
        </div>

        {/* tbody */}
        <div className="overflow-y-auto flex-1">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2">
              <Info size={20} style={{ color: 'var(--color-subtle)' }} />
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '12px', color: 'var(--color-muted)' }}>
                No alerts match the current filter
              </span>
            </div>
          ) : filtered.map((alert, i) => {
            const sev = SEV[alert.severity]
            const TypeIcon = TYPE_ICON[alert.type] ?? Info
            return (
              <div
                key={alert.id}
                className="grid items-center transition-colors"
                style={{
                  gridTemplateColumns: '120px 120px 1fr 140px 90px 70px',
                  padding: '14px 20px',
                  borderBottom: '1px solid var(--color-border)',
                  background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.012)',
                  opacity: alert.acknowledged ? 0.6 : 1,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface2)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.012)')}
              >
                {/* Severity */}
                <div>
                  <span
                    className="text-[10px] px-2 py-1 rounded"
                    style={{ fontFamily: 'var(--font-display)', background: sev.bg, color: sev.color }}
                  >
                    {sev.label}
                  </span>
                </div>
                {/* Type */}
                <div className="flex items-center gap-2">
                  <TypeIcon size={12} style={{ color: sev.color, flexShrink: 0 }} />
                  <span style={{ fontSize: '12px', color: 'var(--color-text)', textTransform: 'capitalize' }}>{alert.type}</span>
                </div>
                {/* Message */}
                <div style={{ fontSize: '12px', color: alert.acknowledged ? 'var(--color-muted)' : 'var(--color-text)', paddingRight: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {alert.message}
                </div>
                {/* Time */}
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--color-muted)' }}>
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </div>
                {/* Status */}
                <div>
                  <span
                    className="text-[10px] px-2 py-1 rounded flex items-center gap-1 w-fit"
                    style={{
                      fontFamily: 'var(--font-display)',
                      background: alert.acknowledged ? 'rgba(0,209,122,0.1)' : 'rgba(255,59,59,0.1)',
                      color: alert.acknowledged ? 'var(--color-green)' : 'var(--color-red)',
                    }}
                  >
                    {alert.acknowledged && <CheckCircle2 size={9} />}
                    {alert.acknowledged ? 'ACK' : 'NEW'}
                  </span>
                </div>
                {/* Action */}
                <div>
                  {!alert.acknowledged && (
                    <button
                      className="text-[11px] px-2 py-1 rounded cursor-pointer transition-all hover:opacity-80"
                      style={{ fontFamily: 'var(--font-display)', color: 'var(--color-cyan)', background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.25)' }}
                      onClick={() => acknowledgeAlert(alert.id)}
                    >
                      ACK
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
