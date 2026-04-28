'use client'

import { OscilloscopeStrip } from '@/components/dashboard/OscilloscopeStrip'
import { KpiCard } from '@/components/dashboard/KpiCard'
import { TheftPanel } from '@/components/dashboard/TheftPanel'
import { useEnergyStore } from '@/lib/store'
import { Activity, Clock, Zap, TrendingUp, AlertTriangle } from 'lucide-react'

export default function DashboardPage() {
  const { latest, alerts, meterId } = useEnergyStore()
  const recentAlerts = alerts.slice(0, 5)

  return (
    <div className="flex flex-col gap-5 h-full" style={{ maxWidth: '100%' }}>

      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
            Consumer Dashboard
          </h1>
          <p style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: 2 }}>
            Meter&nbsp;<span style={{ color: 'var(--color-cyan)' }}>{meterId}</span>
            &nbsp;·&nbsp;Real-time monitoring
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--color-muted)' }}>
            {latest ? new Date(latest.timestamp).toLocaleTimeString() : '—'}
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full" style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.25)' }}>
            <Activity size={12} style={{ color: 'var(--color-cyan)' }} className="animate-pulse-dot" />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--color-cyan)' }}>LIVE</span>
          </div>
        </div>
      </div>

      {/* ── Theft Panel ─────────────────────────────────────────────────── */}
      <div className="shrink-0">
        <TheftPanel />
      </div>

      {/* ── Oscilloscope ────────────────────────────────────────────────── */}
      <div className="shrink-0">
        <div className="flex items-center justify-between mb-2">
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '10px', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Live Waveform
          </span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '10px', color: 'var(--color-subtle)' }}>
            Rolling 60-second window
          </span>
        </div>
        <OscilloscopeStrip />
      </div>

      {/* ── KPI Row ─────────────────────────────────────────────────────── */}
      <div className="grid gap-4 shrink-0" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <KpiCard title="Voltage" unit="V"    field="voltage" precision={1} normalRange={[210, 240]} animDelay="0ms" />
        <KpiCard title="Current" unit="A"    field="current" precision={2} normalRange={[0, 7]}     animDelay="60ms" />
        <KpiCard title="Power"   unit="W"    field="power"   precision={0} normalRange={[0, 1500]}  animDelay="120ms" />
        <KpiCard title="Energy"  unit="kWh"  field="energy"  precision={3} normalRange={[0, 9999]}  animDelay="180ms" />
      </div>

      {/* ── Bottom 3-col Grid ───────────────────────────────────────────── */}
      <div className="grid gap-4 flex-1 min-h-0" style={{ gridTemplateColumns: '1fr 1fr 1.5fr' }}>

        {/* Last Reading */}
        <div className="card p-5 flex flex-col">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)', marginBottom: 16 }}>
            Last Reading
          </div>
          {latest ? (
            <div className="flex flex-col gap-3 flex-1">
              {[
                { label: 'Voltage',  value: `${latest.voltage.toFixed(1)} V`,  ok: true },
                { label: 'Current',  value: `${latest.current.toFixed(2)} A`,  ok: true },
                { label: 'Power',    value: `${latest.power} W`,               ok: latest.power <= 1500 },
                { label: 'Energy',   value: `${latest.energy.toFixed(3)} kWh`, ok: true },
                { label: 'Status',   value: latest.theft ? '⚠ THEFT' : '✓ Normal', ok: !latest.theft },
              ].map(({ label, value, ok }) => (
                <div key={label} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--color-muted)' }}>{label}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 500, color: ok ? 'var(--color-text)' : 'var(--color-red)' }}>{value}</span>
                </div>
              ))}
              <div className="flex items-center gap-1.5 mt-auto pt-2" style={{ fontFamily: 'var(--font-display)', fontSize: '10px', color: 'var(--color-subtle)' }}>
                <Clock size={10} />
                {new Date(latest.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ) : (
            <div style={{ color: 'var(--color-muted)', fontSize: '12px' }}>Waiting for data…</div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="card p-5 flex flex-col gap-4">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)' }}>
            Session Stats
          </div>
          {[
            {
              icon: Zap,
              label: 'Power Factor',
              value: latest ? (latest.power / (latest.voltage * latest.current) || 0).toFixed(2) : '—',
              color: 'var(--color-cyan)',
            },
            {
              icon: TrendingUp,
              label: 'Est. Monthly Bill',
              value: latest ? `₹${((latest.energy * 30 * 8)).toFixed(0)}` : '—',
              color: 'var(--color-amber)',
            },
            {
              icon: AlertTriangle,
              label: 'Active Alerts',
              value: `${alerts.filter(a => !a.acknowledged).length}`,
              color: alerts.filter(a => !a.acknowledged).length > 0 ? 'var(--color-red)' : 'var(--color-green)',
            },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex items-center gap-4 p-3 rounded-lg" style={{ background: 'var(--color-base)', border: '1px solid var(--color-border)' }}>
              <div className="flex items-center justify-center w-9 h-9 rounded-lg shrink-0" style={{ background: `color-mix(in srgb, ${color} 12%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 30%, transparent)` }}>
                <Icon size={15} style={{ color }} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 600, color, lineHeight: 1.2, marginTop: 2 }}>{value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Alerts */}
        <div className="card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)' }}>
              Recent Alerts
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '10px', color: 'var(--color-subtle)' }}>
              {alerts.length} total
            </span>
          </div>
          <div className="flex flex-col gap-2 flex-1 overflow-y-auto" style={{ maxHeight: 260 }}>
            {recentAlerts.length === 0 ? (
              <div style={{ color: 'var(--color-muted)', fontSize: '12px' }}>No alerts recorded.</div>
            ) : recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-3 p-3 rounded-lg"
                style={{
                  background: 'var(--color-base)',
                  border: `1px solid ${alert.severity === 'critical' ? 'rgba(255,59,59,0.25)' : 'var(--color-border)'}`,
                }}
              >
                <span
                  className="shrink-0 text-[10px] px-1.5 py-0.5 rounded mt-0.5"
                  style={{
                    fontFamily: 'var(--font-display)',
                    background: alert.severity === 'critical' ? 'rgba(255,59,59,0.15)' : 'rgba(255,184,0,0.12)',
                    color: alert.severity === 'critical' ? 'var(--color-red)' : 'var(--color-amber)',
                  }}
                >
                  {alert.severity === 'critical' ? 'CRIT' : 'WARN'}
                </span>
                <div className="flex-1 min-w-0">
                  <p style={{ fontSize: '12px', color: 'var(--color-text)', lineHeight: 1.4 }} className="truncate">{alert.message}</p>
                  <p style={{ fontSize: '10px', color: 'var(--color-muted)', fontFamily: 'var(--font-display)', marginTop: 2 }}>
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
