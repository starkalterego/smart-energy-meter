'use client'

import { useEnergyStore } from '@/lib/store'
import { Download, Zap, TrendingUp, AlertTriangle, CalendarDays, Info } from 'lucide-react'

const RATE = 8     // ₹ per kWh
const TAX  = 0.12  // 12%

export default function BillingPage() {
  const { latest, monthlyData, dailyData, meterId } = useEnergyStore()

  const energy       = latest?.energy ?? 0
  const monthKwh     = monthlyData.at(-1)?.kwh ?? 0
  const base         = monthKwh * RATE
  const tax          = base * TAX
  const total        = base + tax
  const dueDate      = new Date(Date.now() + 15 * 86400000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  const prevKwh      = monthlyData.at(-2)?.kwh ?? monthKwh
  const monthChange  = prevKwh > 0 ? ((monthKwh - prevKwh) / prevKwh * 100) : 0

  const handleDownload = () => {
    const lines = [
      '╔══════════════════════════════════════╗',
      '║    ENERGYWATCH — ELECTRICITY BILL    ║',
      '╠══════════════════════════════════════╣',
      `║  Meter ID     : ${meterId.padEnd(20)}║`,
      `║  Billing Month: April 2026           ║`,
      `║  Account No.  : LT-RES-${meterId}    ║`,
      '╠══════════════════════════════════════╣',
      `║  Units Used   : ${String(monthKwh.toFixed(0) + ' kWh').padEnd(20)}║`,
      `║  Rate         : ₹${String(RATE + '/kWh').padEnd(19)}║`,
      `║  Base Amount  : ₹${String(base.toFixed(2)).padEnd(19)}║`,
      `║  Tax (12%)    : ₹${String(tax.toFixed(2)).padEnd(19)}║`,
      '╠══════════════════════════════════════╣',
      `║  TOTAL DUE    : ₹${String(total.toFixed(2)).padEnd(19)}║`,
      `║  Due Date     : ${dueDate.padEnd(20)}║`,
      '╚══════════════════════════════════════╝',
    ].join('\n')
    const blob = new Blob([lines], { type: 'text/plain' })
    const url  = URL.createObjectURL(blob)
    const a    = Object.assign(document.createElement('a'), { href: url, download: `bill_${meterId}_Apr2026.txt` })
    a.click()
    URL.revokeObjectURL(url)
  }

  // Payment status (mock)
  const PAYMENT_STATUS = 'PENDING'

  return (
    <div className="flex flex-col gap-5 h-full">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between shrink-0">
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
            Billing
          </h1>
          <p style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: 2 }}>
            April 2026 · Meter <span style={{ color: 'var(--color-cyan)' }}>{meterId}</span>
          </p>
        </div>
        <button
          id="download-bill-btn"
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs cursor-pointer transition-all hover:opacity-80"
          style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: 'var(--color-cyan)', fontFamily: 'var(--font-display)' }}
        >
          <Download size={13} /> Export Bill
        </button>
      </div>

      {/* ── Main Grid ──────────────────────────────────────────────────── */}
      <div className="grid gap-4 flex-1 min-h-0" style={{ gridTemplateColumns: '2fr 1fr', gridTemplateRows: 'auto 1fr' }}>

        {/* Invoice card — spans full height left column */}
        <div className="card relative overflow-hidden flex flex-col" style={{ gridRow: '1 / 3' }}>
          {/* Radial glow */}
          <div style={{ position: 'absolute', top: 0, right: 0, width: 280, height: 280, background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)', transform: 'translate(30%,-30%)', pointerEvents: 'none' }} />

          {/* Invoice Header */}
          <div className="flex items-start justify-between p-6 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-muted)', marginBottom: 6 }}>
                Tax Invoice
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-text)' }}>
                EnergyWatch
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: 2 }}>Grid Monitor Service · April 2026</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div
                className="inline-flex px-3 py-1.5 rounded-lg mb-2"
                style={{
                  fontFamily: 'var(--font-display)', fontSize: '11px',
                  background: PAYMENT_STATUS === 'PENDING' ? 'rgba(255,184,0,0.12)' : 'rgba(0,209,122,0.1)',
                  color: PAYMENT_STATUS === 'PENDING' ? 'var(--color-amber)' : 'var(--color-green)',
                  border: `1px solid ${PAYMENT_STATUS === 'PENDING' ? 'rgba(255,184,0,0.3)' : 'rgba(0,209,122,0.3)'}`,
                }}
              >
                ● {PAYMENT_STATUS}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--color-muted)' }}>Invoice #INV-2604-{meterId}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--color-muted)', marginTop: 2 }}>
                Due: <span style={{ color: 'var(--color-amber)' }}>{dueDate}</span>
              </div>
            </div>
          </div>

          {/* Bill To */}
          <div className="grid p-6 border-b" style={{ borderColor: 'var(--color-border)', gridTemplateColumns: '1fr 1fr' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)', marginBottom: 8 }}>Bill To</div>
              <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>Sarthak Satyam</div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: 2 }}>Block A, Unit 3</div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>Residential Consumer</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)', marginBottom: 8 }}>Meter Info</div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>ID: <span style={{ color: 'var(--color-cyan)', fontFamily: 'var(--font-display)' }}>{meterId}</span></div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: 2 }}>Category: LT Residential</div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: 2 }}>Tariff: ₹{RATE}/kWh</div>
            </div>
          </div>

          {/* Line Items */}
          <div className="flex-1 p-6">
            <div
              className="grid mb-2 pb-2"
              style={{ gridTemplateColumns: '1fr 80px 80px 100px', borderBottom: '1px solid var(--color-border)', fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)' }}
            >
              <div>Description</div>
              <div style={{ textAlign: 'right' }}>Units</div>
              <div style={{ textAlign: 'right' }}>Rate</div>
              <div style={{ textAlign: 'right' }}>Amount</div>
            </div>

            {[
              { desc: 'Energy Consumption',   units: `${monthKwh.toFixed(0)} kWh`, rate: `₹${RATE}`,  amount: base.toFixed(2), icon: Zap },
              { desc: 'Fixed Charges',         units: '1 month',                   rate: '₹0',         amount: '0.00', icon: CalendarDays },
            ].map(({ desc, units, rate, amount, icon: Icon }) => (
              <div
                key={desc}
                className="grid py-3"
                style={{ gridTemplateColumns: '1fr 80px 80px 100px', borderBottom: '1px solid var(--color-border)', alignItems: 'center' }}
              >
                <div className="flex items-center gap-2">
                  <Icon size={13} style={{ color: 'var(--color-subtle)' }} />
                  <span style={{ fontSize: '13px', color: 'var(--color-text)' }}>{desc}</span>
                </div>
                <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--color-muted)', fontFamily: 'var(--font-display)' }}>{units}</div>
                <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--color-muted)', fontFamily: 'var(--font-display)' }}>{rate}</div>
                <div style={{ textAlign: 'right', fontSize: '13px', color: 'var(--color-text)', fontFamily: 'var(--font-display)' }}>₹{amount}</div>
              </div>
            ))}

            {/* Subtotals */}
            <div className="mt-4 pt-4 space-y-2" style={{ borderTop: '1px solid var(--color-border)' }}>
              {[
                { label: 'Subtotal',    value: `₹${base.toFixed(2)}` },
                { label: `Tax (${TAX * 100}%)`, value: `₹${tax.toFixed(2)}` },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{label}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '12px', color: 'var(--color-text)' }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Total Footer */}
          <div
            className="flex items-center justify-between px-6 py-5"
            style={{ background: 'rgba(0,212,255,0.04)', borderTop: '1px solid rgba(0,212,255,0.2)' }}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-muted)' }}>Total Amount Due</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.6rem', fontWeight: 700, color: 'var(--color-cyan)', lineHeight: 1.1, marginTop: 2 }}>
                ₹{total.toFixed(2)}
              </div>
            </div>
            <button
              id="pay-now-btn"
              className="px-6 py-3 rounded-lg font-medium cursor-pointer transition-all hover:opacity-90"
              style={{ fontFamily: 'var(--font-display)', fontSize: '13px', background: 'var(--color-cyan)', color: '#000' }}
            >
              Pay Now
            </button>
          </div>
        </div>

        {/* Session Usage */}
        <div className="card p-5 flex flex-col gap-5">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)' }}>
            Current Session
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1 }}>
              {energy.toFixed(3)}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: 4, fontFamily: 'var(--font-display)' }}>kWh this session</div>
            <div style={{ fontSize: '12px', color: 'var(--color-cyan)', marginTop: 8, fontFamily: 'var(--font-display)' }}>
              ≈ ₹{(energy * RATE * (1 + TAX)).toFixed(2)} incl. tax
            </div>
          </div>
          {/* Mini usage progress */}
          <div>
            <div className="flex justify-between mb-1.5" style={{ fontFamily: 'var(--font-display)', fontSize: '10px', color: 'var(--color-muted)' }}>
              <span>Monthly progress</span>
              <span style={{ color: 'var(--color-cyan)' }}>{Math.min(100, (monthKwh / 350 * 100)).toFixed(0)}%</span>
            </div>
            <div style={{ height: 4, background: 'var(--color-border2)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${Math.min(100, monthKwh / 350 * 100)}%`, background: 'var(--color-cyan)', borderRadius: 2 }} />
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', color: 'var(--color-subtle)', marginTop: 6 }}>vs. 350 kWh typical</div>
          </div>
        </div>

        {/* Month-over-month */}
        <div className="card p-5 flex flex-col gap-3">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)', marginBottom: 4 }}>
            Month-over-Month
          </div>
          {monthlyData.slice(-3).map((m) => {
            const barPct = (m.kwh / Math.max(...monthlyData.map(x => x.kwh)) * 100)
            return (
              <div key={m.month}>
                <div className="flex justify-between mb-1.5" style={{ fontFamily: 'var(--font-display)', fontSize: '11px' }}>
                  <span style={{ color: 'var(--color-muted)' }}>{m.month}</span>
                  <span style={{ color: 'var(--color-text)' }}>{m.kwh.toFixed(0)} kWh</span>
                </div>
                <div style={{ height: 5, background: 'var(--color-border2)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${barPct}%`, background: 'var(--color-cyan)', borderRadius: 3, opacity: 0.7 }} />
                </div>
              </div>
            )
          })}
          <div className="flex items-center gap-2 mt-2 pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
            <TrendingUp size={12} style={{ color: monthChange > 0 ? 'var(--color-red)' : 'var(--color-green)' }} />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '11px', color: monthChange > 0 ? 'var(--color-red)' : 'var(--color-green)' }}>
              {monthChange > 0 ? '+' : ''}{monthChange.toFixed(1)}% vs last month
            </span>
          </div>
        </div>

      </div>
    </div>
  )
}
