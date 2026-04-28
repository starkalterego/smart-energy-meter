'use client'

import { useEffect, useState } from 'react'
import { Bell, AlertTriangle } from 'lucide-react'
import { useEnergyStore } from '@/lib/store'

function LiveClock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const tick = () => setTime(new Date().toUTCString().slice(17, 25))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span style={{ fontFamily: 'var(--font-display)', fontSize: '12px', color: 'var(--color-muted)' }}>
      {time}&nbsp;<span style={{ color: 'var(--color-subtle)' }}>UTC</span>
    </span>
  )
}

export function Header() {
  const { isOnline, latest, unacknowledgedCount } = useEnergyStore()
  const theft = latest?.theft ?? false

  return (
    <header
      className="shrink-0 flex items-center justify-between gap-4 px-6 border-b border-[var(--color-border)]"
      style={{ height: 'var(--header-h)', background: 'var(--color-surface)' }}
    >
      {/* Left */}
      <div className="flex items-center gap-4">
        <LiveClock />
        <div
          className="hidden sm:block h-4 w-px"
          style={{ background: 'var(--color-border2)' }}
        />
        <span
          className="hidden sm:block text-[11px] tracking-widest uppercase"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--color-subtle)' }}
        >
          Smart Energy Monitor
        </span>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Theft alert banner */}
        {theft && (
          <div
            className="flex items-center gap-2 px-3 py-1 rounded animate-border-glow"
            style={{ background: 'var(--color-red-glow)', border: '1px solid var(--color-red)', fontFamily: 'var(--font-display)', fontSize: '11px', color: 'var(--color-red)' }}
          >
            <AlertTriangle size={12} className="animate-pulse-dot" />
            THEFT DETECTED
          </div>
        )}

        {/* Meter status */}
        <div className={`status-pill ${isOnline ? 'online' : 'offline'}`}>
          <span
            className={`inline-block w-2 h-2 rounded-full ${isOnline ? 'bg-[var(--color-green)] animate-pulse-dot' : 'bg-[var(--color-muted)]'}`}
          />
          {isOnline ? 'ONLINE' : 'OFFLINE'}
        </div>

        {/* Bell */}
        <button
          id="alerts-bell-btn"
          className="relative flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer"
          style={{ background: 'var(--color-surface2)', border: '1px solid var(--color-border)' }}
        >
          <Bell size={15} style={{ color: 'var(--color-muted)' }} />
          {unacknowledgedCount > 0 && (
            <span
              className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center rounded-full text-[9px] font-bold animate-pulse-ring-red"
              style={{ background: 'var(--color-red)', color: '#fff', fontFamily: 'var(--font-display)' }}
            >
              {Math.min(unacknowledgedCount, 9)}
            </span>
          )}
        </button>

        {/* Avatar */}
        <div
          className="flex items-center justify-center w-9 h-9 rounded-full border text-xs font-semibold"
          style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: 'var(--color-cyan)', fontFamily: 'var(--font-display)' }}
        >
          SS
        </div>
      </div>
    </header>
  )
}
