'use client'

import { useEffect } from 'react'
import { startRealtimeSync, stopRealtimeSync } from '@/lib/realtimeSync'

export function DataProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    startRealtimeSync()
    return () => stopRealtimeSync()
  }, [])

  return <>{children}</>
}
