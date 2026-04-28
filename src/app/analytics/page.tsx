'use client'

import { DailyBarChart, MonthlyAreaChart, PeakHeatmap } from '@/components/analytics/Charts'
import { useEnergyStore } from '@/lib/store'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function AnalyticsPage() {
  const { dailyData, monthlyData } = useEnergyStore()

  const totalWeek  = dailyData.reduce((acc, d) => acc + d.kwh, 0)
  const totalMonth = monthlyData.at(-1)?.kwh ?? 0
  const prevMonth  = monthlyData.at(-2)?.kwh ?? totalMonth
  const avgDaily   = totalWeek / (dailyData.length || 1)
  const monthTrend = prevMonth > 0 ? ((totalMonth - prevMonth) / prevMonth) * 100 : 0

  const SummaryCard = ({
    label, value, unit, trend, delay
  }: { label: string; value: string; unit: string; trend?: number; delay: string }) => (
    <div className="card p-5 animate-fade-in-up" style={{ animationDelay: delay }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)', marginBottom: 12 }}>
        {label}
      </div>
      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-end gap-1.5">
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 600, color: 'var(--color-cyan)', lineHeight: 1 }}>
              {value}
            </span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--color-muted)', marginBottom: 2 }}>
              {unit}
            </span>
          </div>
        </div>
        {trend !== undefined && (
          <div
            className="flex items-center gap-1 px-2 py-1 rounded"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '11px',
              background: trend > 0 ? 'rgba(255,59,59,0.1)' : trend < 0 ? 'rgba(0,209,122,0.1)' : 'rgba(107,122,144,0.1)',
              color: trend > 0 ? 'var(--color-red)' : trend < 0 ? 'var(--color-green)' : 'var(--color-muted)',
            }}
          >
            {trend > 0 ? <TrendingUp size={11} /> : trend < 0 ? <TrendingDown size={11} /> : <Minus size={11} />}
            {Math.abs(trend).toFixed(1)}%
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-5 h-full">

      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="shrink-0">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
          Analytics
        </h1>
        <p style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: 2 }}>Historical usage trends and peak consumption insights</p>
      </div>

      {/* ── KPI Summary Row ──────────────────────────────────────────────── */}
      <div className="grid gap-4 shrink-0" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <SummaryCard label="This Week"        value={totalWeek.toFixed(1)}   unit="kWh"      delay="0ms" />
        <SummaryCard label="This Month"       value={totalMonth.toFixed(0)}  unit="kWh"      trend={monthTrend} delay="60ms" />
        <SummaryCard label="Daily Average"    value={avgDaily.toFixed(1)}    unit="kWh/day"  delay="120ms" />
        <SummaryCard label="Est. Monthly Bill" value={`₹${(totalMonth * 8).toFixed(0)}`} unit="/mo" delay="180ms" />
      </div>

      {/* ── Charts Row ──────────────────────────────────────────────────── */}
      <div className="grid gap-4 shrink-0" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <DailyBarChart />
        <MonthlyAreaChart />
      </div>

      {/* ── Heatmap ─────────────────────────────────────────────────────── */}
      <div className="flex-1 min-h-0">
        <PeakHeatmap />
      </div>

    </div>
  )
}
