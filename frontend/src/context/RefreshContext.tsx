import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

type RefreshContextValue = {
  version: number
  refreshAll: () => void
}

const RefreshContext = createContext<RefreshContextValue | null>(null)

export function RefreshProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0)
  const refreshAll = useCallback(() => setVersion((v) => v + 1), [])

  const value = useMemo(() => ({ version, refreshAll }), [version, refreshAll])

  return <RefreshContext.Provider value={value}>{children}</RefreshContext.Provider>
}

export function useRefresh(): RefreshContextValue {
  const ctx = useContext(RefreshContext)
  if (!ctx) throw new Error('useRefresh deve ser usado dentro de RefreshProvider')
  return ctx
}
