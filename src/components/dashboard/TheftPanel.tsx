'use client'

import { useEnergyStore } from '@/lib/store'
import { AlertTriangle, CheckCircle, ShieldOff, Shield } from 'lucide-react'

export function TheftPanel() {
  const { latest, relayEnabled } = useEnergyStore()
  const theft = latest?.theft ?? false

  if (theft) {
    return (
      <div
        className="relative overflow-hidden rounded-lg border animate-border-glow"
        style={{ border: '1px solid var(--color-red)', background: 'rgba(255,59,59,0.06)' }}
      >
        {/* Pulsing background gradient */}
        <div
          className="absolute inset-0 animate-pulse-ring-red"
          style={{ background: 'radial-gradient(ellipse at center, rgba(255,59,59,0.12) 0%, transparent 70%)' }}
        />

        <div className="relative flex items-center gap-5 px-6 py-4">
          <div
            className="flex items-center justify-center w-12 h-12 rounded-lg shrink-0"
            style={{ background: 'rgba(255,59,59,0.15)', border: '1px solid rgba(255,59,59,0.4)' }}
          >
            <ShieldOff size={22} style={{ color: 'var(--color-red)' }} />
          </div>

          <div className="flex-1">
            <div
              className="text-sm font-semibold mb-0.5"
              style={{ color: 'var(--color-red)', fontFamily: 'var(--font-display)' }}
            >
              ⚠ POWER THEFT DETECTED
            </div>
            <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
              Voltage / Current mismatch detected at meter M001.
              {relayEnabled && ' Relay cutoff is ACTIVE — load disconnected.'}
              {!relayEnabled && ' Enable relay cutoff from sidebar to disconnect load.'}
            </div>
          </div>

          <div className="flex gap-2 shrink-0">
            {relayEnabled && (
              <span
                className="flex items-center gap-1 text-[11px] px-3 py-1 rounded-full animate-pulse-ring-red"
                style={{ background: 'rgba(255,59,59,0.2)', color: 'var(--color-red)', border: '1px solid rgba(255,59,59,0.4)', fontFamily: 'var(--font-display)' }}
              >
                RELAY CUTOFF ACTIVE
              </span>
            )}
            <span
              className="flex items-center gap-1 text-[11px] px-3 py-1 rounded-full"
              style={{ background: 'rgba(255,184,0,0.12)', color: 'var(--color-amber)', border: '1px solid rgba(255,184,0,0.3)', fontFamily: 'var(--font-display)' }}
            >
              <AlertTriangle size={10} /> ALERT ACTIVE
            </span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex items-center gap-5 px-6 py-4 rounded-lg"
      style={{ background: 'rgba(0,209,122,0.06)', border: '1px solid rgba(0,209,122,0.2)' }}
    >
      <div
        className="flex items-center justify-center w-12 h-12 rounded-lg shrink-0"
        style={{ background: 'rgba(0,209,122,0.12)', border: '1px solid rgba(0,209,122,0.3)' }}
      >
        <Shield size={22} style={{ color: 'var(--color-green)' }} />
      </div>
      <div>
        <div
          className="text-sm font-semibold mb-0.5"
          style={{ color: 'var(--color-green)', fontFamily: 'var(--font-display)' }}
        >
          SYSTEM NORMAL
        </div>
        <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
          No theft detected. All sensors within normal parameters.
        </div>
      </div>
      <div className="ml-auto">
        <CheckCircle size={20} style={{ color: 'var(--color-green)' }} />
      </div>
    </div>
  )
}
