'use client'

import { useEnergyStore } from '@/lib/store'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  AreaChart, Area,
} from 'recharts'

/* ─── Shared tooltip style ─────────────────────────────────────────────────── */
const tooltipStyle = {
  contentStyle: {
    background: 'var(--color-surface2)',
    border: '1px solid var(--color-border)',
    fontSize: 11,
    fontFamily: 'var(--font-display)',
    color: 'var(--color-text)',
    borderRadius: 6,
    padding: '6px 10px',
  },
  cursor: { fill: 'rgba(0,212,255,0.05)' },
} as const

const axisStyle = { fontFamily: 'var(--font-display)', fontSize: 11, fill: 'var(--color-muted)' }

/* ─── Daily Bar Chart ───────────────────────────────────────────────────────── */
export function DailyBarChart() {
  const { dailyData } = useEnergyStore()
  const max = Math.max(...dailyData.map(d => d.kwh), 1)

  return (
    <div className="card p-5 flex flex-col">
      <div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)' }}>
          Daily Consumption
        </div>
        <div style={{ fontSize: '11px', color: 'var(--color-subtle)', marginTop: 2, marginBottom: 16 }}>Last 7 days · kWh</div>
      </div>
      {/* minWidth: 0 prevents Recharts negative-size warning */}
      <div style={{ height: 210, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dailyData} barSize={28} margin={{ top: 4, right: 8, bottom: 0, left: -8 }}>
            <CartesianGrid strokeDasharray="3 0" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="day" tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={28} />
            <Tooltip
              {...tooltipStyle}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(v: any) => v != null ? [`${Number(v).toFixed(1)} kWh`, 'Consumption'] : ['—', 'Consumption']}
            />
            <Bar dataKey="kwh" radius={[3, 3, 0, 0]}>
              {dailyData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.kwh === max ? '#00D4FF' : 'rgba(0,212,255,0.45)'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/* ─── Monthly Area Chart ────────────────────────────────────────────────────── */
export function MonthlyAreaChart() {
  const { monthlyData } = useEnergyStore()

  return (
    <div className="card p-5 flex flex-col">
      <div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)' }}>
          Monthly Trend
        </div>
        <div style={{ fontSize: '11px', color: 'var(--color-subtle)', marginTop: 2, marginBottom: 16 }}>Last 6 months · kWh</div>
      </div>
      <div style={{ height: 210, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={monthlyData} margin={{ top: 4, right: 8, bottom: 0, left: -8 }}>
            <defs>
              <linearGradient id="monthly-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00D4FF" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#00D4FF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 0" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={32} />
            <Tooltip
              {...tooltipStyle}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(v: any) => v != null ? [`${Number(v).toFixed(0)} kWh`, 'Usage'] : ['—', 'Usage']}
            />
            <Area
              type="monotone" dataKey="kwh"
              stroke="#00D4FF" strokeWidth={2}
              fill="url(#monthly-grad)"
              dot={{ r: 4, fill: '#00D4FF', stroke: 'var(--color-surface)', strokeWidth: 2 }}
              activeDot={{ r: 5, fill: '#00D4FF' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/* ─── Peak Heatmap ──────────────────────────────────────────────────────────── */
export function PeakHeatmap() {
  const { peakData } = useEnergyStore()
  if (!peakData.length) return null

  const days  = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  // Show every 3rd hour label; ensure labels are readable
  const hourLabels = Array.from({ length: 24 }, (_, h) => {
    if (h % 6 !== 0) return ''
    if (h === 0)  return '12a'
    if (h === 12) return '12p'
    return h < 12 ? `${h}a` : `${h - 12}p`
  })

  const getColor = (v: number) =>
    v <= 1 ? '#0C1712' :
    v <= 3 ? '#0C3022' :
    v <= 5 ? '#0A5A3A' :
    v <= 7 ? '#0E9B5E' :
    v <= 9 ? '#00C97A' :
              '#00D4FF'

  return (
    <div className="card p-5">
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)' }}>
        Peak Usage Heatmap
      </div>
      <div style={{ fontSize: '11px', color: 'var(--color-subtle)', marginTop: 2, marginBottom: 20 }}>
        24-hour × 7-day intensity · darker = lower usage · cyan = peak
      </div>

      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 560 }}>
          {/* Hour labels */}
          <div style={{ display: 'flex', paddingLeft: 40, marginBottom: 4 }}>
            {Array.from({ length: 24 }, (_, h) => (
              <div
                key={h}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  fontFamily: 'var(--font-display)',
                  fontSize: 11,       // was 9 — bumped up
                  color: hourLabels[h] ? 'var(--color-muted)' : 'transparent',
                }}
              >
                {hourLabels[h] || '·'}
              </div>
            ))}
          </div>

          {/* Rows */}
          {peakData.map((row, dayIdx) => (
            <div key={dayIdx} style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
              <div
                style={{
                  width: 36, flexShrink: 0, textAlign: 'right', paddingRight: 8,
                  fontFamily: 'var(--font-display)', fontSize: 11, color: 'var(--color-muted)',
                }}
              >
                {days[dayIdx]}
              </div>
              {row.map((val, h) => (
                <div
                  key={h}
                  className="heatmap-cell"
                  style={{
                    flex: 1,
                    marginLeft: 1,
                    height: 22,  // taller cells
                    background: getColor(val),
                    borderRadius: 2,
                  }}
                  title={`${days[dayIdx]} ${h}:00 — intensity ${val}/10`}
                />
              ))}
            </div>
          ))}

          {/* Legend */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6, marginTop: 12 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 11, color: 'var(--color-muted)' }}>Low</span>
            {[1, 3, 5, 7, 9, 10].map((v) => (
              <div key={v} style={{ width: 22, height: 10, borderRadius: 2, background: getColor(v) }} />
            ))}
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 11, color: 'var(--color-muted)' }}>Peak</span>
          </div>
        </div>
      </div>
    </div>
  )
}
