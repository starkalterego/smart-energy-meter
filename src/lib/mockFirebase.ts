/**
 * Mock Firebase data simulator.
 * Pushes randomised sensor readings every 2 seconds.
 *
 * TODO: Replace this module with real Firebase Realtime Database listeners
 *       once a Firebase project is configured. Wire up:
 *         - onValue(ref(db, `/meters/M001/latest`), ...)  → store.setLatest()
 *         - onChildAdded(ref(db, `/meters/M001/history`), ...) → store.appendHistory()
 */

import { useEnergyStore, type MeterReading, type Alert } from './store'

let intervalId: ReturnType<typeof setInterval> | null = null
let tickCount = 0

function randomBetween(min: number, max: number, decimals = 1) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals))
}

function generateReading(theftForced = false): MeterReading {
  const baseVoltage = 220 + Math.sin(tickCount * 0.1) * 5 + randomBetween(-2, 2)
  const baseCurrent = 5.2 + Math.sin(tickCount * 0.07) * 1.5 + randomBetween(-0.3, 0.3)
  const isTheft = theftForced || (Math.random() < 0.03) // 3% random theft triggers

  return {
    voltage: parseFloat(baseVoltage.toFixed(1)),
    current: parseFloat(baseCurrent.toFixed(2)),
    power: parseFloat((baseVoltage * baseCurrent).toFixed(0)),
    energy: parseFloat((12.5 + tickCount * 0.001).toFixed(3)),
    theft: isTheft,
    timestamp: new Date().toISOString(),
    relayOn: useEnergyStore.getState().relayEnabled,
  }
}

function generateAlertForReading(reading: MeterReading): Alert | null {
  if (reading.theft) {
    return {
      id: `alert-${Date.now()}`,
      type: 'theft',
      severity: 'critical',
      message: `Power theft detected — Voltage/Current mismatch at meter ${useEnergyStore.getState().meterId}`,
      timestamp: reading.timestamp,
      acknowledged: false,
    }
  }
  if (reading.power > 1500) {
    return {
      id: `alert-${Date.now()}`,
      type: 'overload',
      severity: 'warning',
      message: `Overload warning — ${reading.power}W exceeds safe threshold (1500W)`,
      timestamp: reading.timestamp,
      acknowledged: false,
    }
  }
  return null
}

function generateStaticHistoricalData() {
  const store = useEnergyStore.getState()

  // Daily data — last 7 days
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  store.setDailyData(days.map((day) => ({ day, kwh: randomBetween(8, 18) })))

  // Monthly data — last 6 months
  const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr']
  store.setMonthlyData(months.map((month) => ({ month, kwh: randomBetween(180, 320) })))

  // Peak heatmap — 7 days × 24 hours (intensity 0–10)
  const peakData = Array.from({ length: 7 }, () =>
    Array.from({ length: 24 }, (_, h) => {
      // Morning and evening spikes
      const base = h >= 7 && h <= 9 ? 7 : h >= 18 && h <= 21 ? 8 : h >= 22 || h <= 5 ? 1 : 4
      return Math.min(10, Math.max(0, base + randomBetween(-2, 2, 0)))
    })
  )
  store.setPeakData(peakData)

  // Seed initial history
  for (let i = 59; i >= 0; i--) {
    tickCount = i
    store.appendHistory(generateReading())
  }
  tickCount = 0

  // Seed a few historical alerts
  store.addAlert({
    id: 'init-1',
    type: 'tamper',
    severity: 'warning',
    message: 'Meter enclosure tamper detected at meter M001',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    acknowledged: true,
  })
  store.addAlert({
    id: 'init-2',
    type: 'overload',
    severity: 'warning',
    message: 'Overload warning — 1620W exceeds safe threshold (1500W)',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    acknowledged: true,
  })
}

export function startMockFirebase() {
  if (intervalId) return // already running

  generateStaticHistoricalData()

  intervalId = setInterval(() => {
    tickCount++
    const reading = generateReading()
    const store = useEnergyStore.getState()
    store.setLatest(reading)
    store.appendHistory(reading)

    const alert = generateAlertForReading(reading)
    if (alert) store.addAlert(alert)
  }, 2000)
}

export function stopMockFirebase() {
  if (intervalId) {
    clearInterval(intervalId)
    intervalId = null
  }
}
