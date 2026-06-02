import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Aba } from '../types/models'

export type NavFilters = {
  agendaData?: string
  petFichaId?: string
  clienteId?: string
}

type NavigationContextValue = {
  aba: Aba
  filters: NavFilters
  compactList: boolean
  navigate: (aba: Aba, filters?: NavFilters) => void
  setCompactList: (value: boolean) => void
}

const NavigationContext = createContext<NavigationContextValue | null>(null)

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [aba, setAba] = useState<Aba>('dashboard')
  const [filters, setFilters] = useState<NavFilters>({})
  const [compactList, setCompactList] = useState(false)

  const navigate = useCallback((novaAba: Aba, novosFiltros?: NavFilters) => {
    setAba(novaAba)
    setFilters(novosFiltros ?? {})
  }, [])

  const value = useMemo(
    () => ({ aba, filters, compactList, navigate, setCompactList }),
    [aba, filters, compactList, navigate],
  )

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>
}

export function useNavigation(): NavigationContextValue {
  const ctx = useContext(NavigationContext)
  if (!ctx) throw new Error('useNavigation deve ser usado dentro de NavigationProvider')
  return ctx
}
