'use client'

import { useState } from 'react'
import { useEnergyStore } from '@/lib/store'
import { Bell, Server, PowerOff, Save, CheckCircle, Info } from 'lucide-react'

export default function SettingsPage() {
  const { relayEnabled, setRelayEnabled } = useEnergyStore()
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({
    meterId:          'M001',
    location:         'Block A, Unit 3',
    account:          'LT-RES-M001',
    theftAlerts:      true,
    overloadAlerts:   true,
    tamperAlerts:     true,
    thresholdVoltage: '240',
    thresholdPower:   '1500',
  })

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const InputField = ({ label, id, value, onChange, hint }: { label: string; id: string; value: string; onChange: (v: string) => void; hint?: string }) => (
    <div>
      <label htmlFor={id} style={{ display: 'block', fontFamily: 'var(--font-display)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-muted)', marginBottom: 6 }}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: '9px 12px',
          borderRadius: 8,
          fontSize: '13px',
          outline: 'none',
          background: 'var(--color-base)',
          border: '1px solid var(--color-border2)',
          color: 'var(--color-text)',
          fontFamily: 'var(--font-display)',
          transition: 'border-color 0.15s',
        }}
        onFocus={(e) => (e.target.style.borderColor = 'rgba(0,212,255,0.6)')}
        onBlur={(e)  => (e.target.style.borderColor = 'var(--color-border2)')}
      />
      {hint && <p style={{ fontSize: '11px', color: 'var(--color-subtle)', marginTop: 4, fontFamily: 'var(--font-body)' }}>{hint}</p>}
    </div>
  )

  const ToggleRow = ({ label, desc, id, checked, onChange }: { label: string; desc: string; id: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <div
      className="flex items-center justify-between py-4"
      style={{ borderBottom: '1px solid var(--color-border)' }}
    >
      <div>
        <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text)' }}>{label}</div>
        <div style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: 2 }}>{desc}</div>
      </div>
      <label className="relay-toggle shrink-0 ml-8">
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="relay-slider" />
      </label>
    </div>
  )

  return (
    <div className="flex flex-col gap-5 h-full">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between shrink-0">
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
            Settings
          </h1>
          <p style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: 2 }}>Meter configuration and notification preferences</p>
        </div>
        <button
          id="settings-save-btn"
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '12px',
            background: saved ? 'rgba(0,209,122,0.15)' : 'rgba(0,212,255,0.12)',
            border: `1px solid ${saved ? 'rgba(0,209,122,0.4)' : 'rgba(0,212,255,0.35)'}`,
            color: saved ? 'var(--color-green)' : 'var(--color-cyan)',
          }}
        >
          {saved ? <CheckCircle size={14} /> : <Save size={14} />}
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      {/* ── Two-column layout ────────────────────────────────────────────── */}
      <div className="grid gap-4 flex-1 min-h-0" style={{ gridTemplateColumns: '1fr 1fr', gridTemplateRows: 'auto auto 1fr', alignContent: 'start' }}>

        {/* Meter Details */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex items-center justify-center w-7 h-7 rounded" style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)' }}>
              <Server size={13} style={{ color: 'var(--color-cyan)' }} />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 600, color: 'var(--color-text)' }}>Meter Details</span>
          </div>
          <div style={{ display: 'grid', gap: 16, gridTemplateColumns: '1fr 1fr' }}>
            <InputField label="Meter ID"  id="s-meter-id" value={form.meterId}  onChange={(v) => setForm({ ...form, meterId: v })} />
            <InputField label="Account No."  id="s-account" value={form.account} onChange={(v) => setForm({ ...form, account: v })} />
            <div style={{ gridColumn: '1 / -1' }}>
              <InputField label="Location"  id="s-location"  value={form.location} onChange={(v) => setForm({ ...form, location: v })} />
            </div>
          </div>
        </div>

        {/* Alert Thresholds */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="flex items-center justify-center w-7 h-7 rounded" style={{ background: 'rgba(255,184,0,0.1)', border: '1px solid rgba(255,184,0,0.2)' }}>
              <Info size={13} style={{ color: 'var(--color-amber)' }} />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 600, color: 'var(--color-text)' }}>Alert Thresholds</span>
          </div>
          <div style={{ display: 'grid', gap: 16, gridTemplateColumns: '1fr 1fr' }}>
            <InputField
              label="Max Voltage (V)" id="s-voltage"
              value={form.thresholdVoltage}
              onChange={(v) => setForm({ ...form, thresholdVoltage: v })}
              hint="Alert triggers above this value"
            />
            <InputField
              label="Max Power (W)" id="s-power"
              value={form.thresholdPower}
              onChange={(v) => setForm({ ...form, thresholdPower: v })}
              hint="Overload warning threshold"
            />
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center justify-center w-7 h-7 rounded" style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)' }}>
              <Bell size={13} style={{ color: 'var(--color-cyan)' }} />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 600, color: 'var(--color-text)' }}>Alert Preferences</span>
          </div>
          <ToggleRow id="t-theft"    label="Theft Detection"  desc="Alert on voltage/current mismatch" checked={form.theftAlerts}    onChange={(v) => setForm({ ...form, theftAlerts: v })} />
          <ToggleRow id="t-overload" label="Overload Warnings" desc="Alert when power exceeds threshold"  checked={form.overloadAlerts} onChange={(v) => setForm({ ...form, overloadAlerts: v })} />
          <ToggleRow id="t-tamper"   label="Tamper Alerts"     desc="Physical meter tamper detection"    checked={form.tamperAlerts}   onChange={(v) => setForm({ ...form, tamperAlerts: v })} />
        </div>

        {/* Relay Control */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5">
            <div
              className="flex items-center justify-center w-7 h-7 rounded"
              style={{ background: relayEnabled ? 'rgba(255,59,59,0.12)' : 'rgba(0,212,255,0.1)', border: `1px solid ${relayEnabled ? 'rgba(255,59,59,0.3)' : 'rgba(0,212,255,0.2)'}` }}
            >
              <PowerOff size={13} style={{ color: relayEnabled ? 'var(--color-red)' : 'var(--color-cyan)' }} />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '12px', fontWeight: 600, color: 'var(--color-text)' }}>Remote Relay Control</span>
          </div>

          <div
            className="flex items-center justify-between p-4 rounded-lg mb-4"
            style={{ background: relayEnabled ? 'rgba(255,59,59,0.06)' : 'var(--color-base)', border: `1px solid ${relayEnabled ? 'rgba(255,59,59,0.3)' : 'var(--color-border)'}` }}
          >
            <div>
              <div style={{ fontSize: '13px', fontWeight: 500, color: relayEnabled ? 'var(--color-red)' : 'var(--color-text)' }}>
                {relayEnabled ? 'Relay Active — Load Disconnected' : 'Relay Inactive — Load Connected'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-muted)', marginTop: 2 }}>
                {relayEnabled ? 'Power supply is currently interrupted' : 'Power supply is currently active'}
              </div>
            </div>
            <div className="relay-danger">
              <label className="relay-toggle shrink-0 ml-6">
                <input id="s-relay" type="checkbox" checked={relayEnabled} onChange={(e) => setRelayEnabled(e.target.checked)} />
                <span className="relay-slider" />
              </label>
            </div>
          </div>

          {relayEnabled && (
            <div
              className="p-3 rounded-lg text-xs"
              style={{ background: 'var(--color-red-glow)', border: '1px solid rgba(255,59,59,0.3)', color: 'var(--color-red)', fontFamily: 'var(--font-display)' }}
            >
              ⚠ WARNING — Power supply is interrupted. Disable relay to restore electricity to this meter.
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
