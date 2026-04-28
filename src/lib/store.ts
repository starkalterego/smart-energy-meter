'use client'

import { create } from 'zustand'

export interface MeterReading {
  voltage: number
  current: number
  power: number
  energy: number
  theft: boolean
  timestamp: string
  relayOn: boolean
}

export interface Alert {
  id: string
  type: 'theft' | 'overload' | 'tamper' | 'normal'
  message: string
  severity: 'critical' | 'warning' | 'info'
  timestamp: string
  acknowledged: boolean
}

interface EnergyStore {
  meterId: string
  latest: MeterReading | null
  history: MeterReading[]       // rolling 60-second window for oscilloscope
  dailyData: { day: string; kwh: number }[]
  monthlyData: { month: string; kwh: number }[]
  peakData: number[][]          // [7 days][24 hours]
  alerts: Alert[]
  relayEnabled: boolean
  isOnline: boolean
  unacknowledgedCount: number

  setLatest: (reading: MeterReading) => void
  appendHistory: (reading: MeterReading) => void
  setDailyData: (data: { day: string; kwh: number }[]) => void
  setMonthlyData: (data: { month: string; kwh: number }[]) => void
  setPeakData: (data: number[][]) => void
  addAlert: (alert: Alert) => void
  acknowledgeAlert: (id: string) => void
  setRelayEnabled: (val: boolean) => void
  setIsOnline: (val: boolean) => void
}

export const useEnergyStore = create<EnergyStore>((set, get) => ({
  meterId: 'M001',
  latest: null,
  history: [],
  dailyData: [],
  monthlyData: [],
  peakData: [],
  alerts: [],
  relayEnabled: false,
  isOnline: false,
  unacknowledgedCount: 0,

  setLatest: (reading) => set({ latest: reading, isOnline: true }),

  appendHistory: (reading) =>
    set((state) => ({
      history: [...state.history.slice(-59), reading],
    })),

  setDailyData: (data) => set({ dailyData: data }),
  setMonthlyData: (data) => set({ monthlyData: data }),
  setPeakData: (data) => set({ peakData: data }),

  addAlert: (alert) =>
    set((state) => ({
      alerts: [alert, ...state.alerts].slice(0, 200),
      unacknowledgedCount: state.unacknowledgedCount + (alert.acknowledged ? 0 : 1),
    })),

  acknowledgeAlert: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)),
      unacknowledgedCount: Math.max(0, state.unacknowledgedCount - 1),
    })),

  setRelayEnabled: (val) => set({ relayEnabled: val }),
  setIsOnline: (val) => set({ isOnline: val }),
}))
