import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { apiBaseUrl, setApiStatusHandler } from '../api/client'

type ApiHealthContextValue = {
  online: boolean
  checking: boolean
  lastChecked: Date | null
  verificar: () => Promise<void>
}

const ApiHealthContext = createContext<ApiHealthContextValue | null>(null)

async function pingHealth(): Promise<boolean> {
  try {
    const base = apiBaseUrl() || ''
    const response = await fetch(`${base}/actuator/health`, { method: 'GET' })
    return response.ok
  } catch {
    return false
  }
}

export function ApiHealthProvider({ children }: { children: ReactNode }) {
  const [online, setOnline] = useState(true)
  const [checking, setChecking] = useState(false)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  const verificar = useCallback(async () => {
    setChecking(true)
    const ok = await pingHealth()
    setOnline(ok)
    setLastChecked(new Date())
    setChecking(false)
  }, [])

  useEffect(() => {
    setApiStatusHandler(setOnline)
    void verificar()
    const interval = window.setInterval(() => {
      if (!online) void verificar()
    }, 15000)
    return () => {
      window.clearInterval(interval)
      setApiStatusHandler(() => {})
    }
  }, [online, verificar])

  const value = useMemo(
    () => ({ online, checking, lastChecked, verificar }),
    [online, checking, lastChecked, verificar],
  )

  return <ApiHealthContext.Provider value={value}>{children}</ApiHealthContext.Provider>
}

export function useApiHealth(): ApiHealthContextValue {
  const ctx = useContext(ApiHealthContext)
  if (!ctx) throw new Error('useApiHealth deve ser usado dentro de ApiHealthProvider')
  return ctx
}
