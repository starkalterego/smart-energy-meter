'use client'

import { useEnergyStore } from '@/lib/store'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'

export function OscilloscopeStrip() {
  const { history } = useEnergyStore()

  const data = history.map((r, i) => ({
    t: i,
    V: r.voltage,
    A: r.current,
  }))

  return (
    <div className="oscilloscope" style={{ height: 192 }}>
      {/* Labels row */}
      <div className="flex items-center justify-between px-4 pt-3 pb-1" style={{ position: 'relative', zIndex: 10 }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '10px', color: '#00d17a', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          ─── LIVE WAVEFORM ───
        </span>
        <div className="flex items-center gap-5" style={{ fontFamily: 'var(--font-display)', fontSize: '10px' }}>
          <span style={{ color: '#00d17a' }}>
            <span style={{ display: 'inline-block', width: 16, height: 1.5, background: '#00d17a', marginRight: 5, verticalAlign: 'middle' }} />
            VOLT (V)
          </span>
          <span style={{ color: '#00D4FF' }}>
            <span style={{ display: 'inline-block', width: 16, height: 1.5, background: '#00D4FF', marginRight: 5, verticalAlign: 'middle' }} />
            CURR (A)
          </span>
          {history.at(-1) && (
            <span style={{ color: 'var(--color-subtle)', marginLeft: 8 }}>
              {history.at(-1)!.voltage.toFixed(1)}V · {history.at(-1)!.current.toFixed(2)}A
            </span>
          )}
        </div>
      </div>

      {/* Chart — minWidth: 0 fixes Recharts container warning */}
      <div style={{ height: 148, minWidth: 0, position: 'relative', zIndex: 10 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 16, bottom: 0, left: -24 }}>
            <CartesianGrid strokeDasharray="0" stroke="rgba(0,255,100,0.05)" />
            <XAxis dataKey="t" hide />
            <YAxis yAxisId="v" domain={[200, 240]} tick={{ fontFamily: 'var(--font-display)', fontSize: 9, fill: 'rgba(0,255,100,0.4)' }} tickLine={false} axisLine={false} />
            <YAxis yAxisId="a" orientation="right" domain={[3, 8]} tick={{ fontFamily: 'var(--font-display)', fontSize: 9, fill: 'rgba(0,212,255,0.4)' }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: '#050809',
                border: '1px solid #1a2a1a',
                fontSize: '11px',
                fontFamily: 'var(--font-display)',
                color: '#00d17a',
                borderRadius: 6,
                padding: '4px 8px',
              }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(v: any, name: any) => v != null ? [`${Number(v).toFixed(String(name) === 'A' ? 2 : 1)} ${String(name) === 'V' ? 'V' : 'A'}`, String(name)] : ['—', String(name)]}
              labelFormatter={() => ''}
            />
            <Line yAxisId="v" type="monotone" dataKey="V" stroke="#00d17a" strokeWidth={1.5} dot={false} isAnimationActive={false} />
            <Line yAxisId="a" type="monotone" dataKey="A" stroke="#00D4FF" strokeWidth={1.5} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
