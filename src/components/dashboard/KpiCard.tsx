'use client'

import { useEnergyStore } from '@/lib/store'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import {
  AreaChart, Area, ResponsiveContainer, Tooltip
} from 'recharts'

interface KpiCardProps {
  title: string
  unit: string
  field: 'voltage' | 'current' | 'power' | 'energy'
  precision: number
  normalRange: [number, number]
  animDelay: string
}

export function KpiCard({ title, unit, field, precision, normalRange, animDelay }: KpiCardProps) {
  const { latest, history } = useEnergyStore()
  const value = latest ? (latest[field] as number) : 0
  const isNormal = value >= normalRange[0] && value <= normalRange[1]

  const sparkData = history.slice(-20).map((r, i) => ({ i, v: r[field] as number }))
  const prev = history.length > 10 ? (history[history.length - 10][field] as number) : value
  const trend = prev !== 0 ? ((value - prev) / prev) * 100 : 0

  const accent = isNormal ? 'var(--color-cyan)' : 'var(--color-red)'

  return (
    <div
      className="card relative overflow-hidden animate-fade-in-up"
      style={{
        animationDelay: animDelay,
        border: `1px solid ${isNormal ? 'var(--color-border)' : 'rgba(255,59,59,0.35)'}`,
        boxShadow: isNormal ? 'none' : '0 0 18px rgba(255,59,59,0.12)',
      }}
    >
      {/* Gradient background */}
      <div
        style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(ellipse at top right, ${isNormal ? 'rgba(0,212,255,0.04)' : 'rgba(255,59,59,0.06)'} 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative', padding: '16px 20px 4px' }}>
        {/* Title + Trend */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
          <div
            style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)' }}
          >
            {title}
          </div>
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 3,
              fontFamily: 'var(--font-display)', fontSize: '10px',
              padding: '2px 6px', borderRadius: 4,
              background: trend >= 0 ? 'rgba(0,212,255,0.08)' : 'rgba(255,59,59,0.08)',
              color: trend >= 0 ? 'var(--color-cyan)' : 'var(--color-red)',
            }}
          >
            {trend >= 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
            {Math.abs(trend).toFixed(1)}%
          </div>
        </div>

        {/* Value */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, marginBottom: 8 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 600, lineHeight: 1, color: isNormal ? 'var(--color-text)' : 'var(--color-red)' }}>
            {value.toFixed(precision)}
          </span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '12px', color: 'var(--color-muted)', marginBottom: 2 }}>{unit}</span>
        </div>

        {/* Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: isNormal ? 'var(--color-green)' : 'var(--color-red)', animation: 'pulse-dot 2s ease-in-out infinite' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)' }}>
            {isNormal ? 'NORMAL' : 'OUT OF RANGE'}
          </span>
        </div>
      </div>

      {/* Sparkline — fixed height container, minWidth: 0 to fix Recharts warning */}
      <div style={{ height: 52, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sparkData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`grad-${field}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity={0.35} />
                <stop offset="100%" stopColor={accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="v"
              stroke={accent}
              strokeWidth={1.5}
              fill={`url(#grad-${field})`}
              dot={false}
              isAnimationActive={false}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-surface2)',
                border: '1px solid var(--color-border)',
                fontSize: '11px',
                fontFamily: 'var(--font-display)',
                color: 'var(--color-text)',
                borderRadius: 6,
                padding: '4px 8px',
              }}
              itemStyle={{ color: accent }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(v: any) => v != null ? [`${Number(v).toFixed(precision)} ${unit}`, ''] : ['—', '']}
              labelFormatter={() => ''}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
