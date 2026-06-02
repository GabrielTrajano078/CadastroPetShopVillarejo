import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

const AUTO_DISMISS_MS = 5000

type FlashContextValue = {
  mensagem: string
  erro: string
  setMensagem: (msg: string) => void
  setErro: (msg: string) => void
  clearFlash: () => void
}

const FlashContext = createContext<FlashContextValue | null>(null)

export function useFlash(): FlashContextValue {
  const ctx = useContext(FlashContext)
  if (!ctx) throw new Error('useFlash deve ser usado dentro de PanelShell')
  return ctx
}

export function FlashProvider({ children }: { children: ReactNode }) {
  const [mensagem, setMensagemState] = useState('')
  const [erro, setErroState] = useState('')

  const setMensagem = useCallback((msg: string) => {
    setMensagemState(msg)
    setErroState('')
  }, [])

  const setErro = useCallback((msg: string) => {
    setErroState(msg)
    setMensagemState('')
  }, [])

  const clearFlash = useCallback(() => {
    setMensagemState('')
    setErroState('')
  }, [])

  useEffect(() => {
    if (!mensagem && !erro) return
    const timer = window.setTimeout(clearFlash, AUTO_DISMISS_MS)
    return () => window.clearTimeout(timer)
  }, [mensagem, erro, clearFlash])

  const value = useMemo(
    () => ({ mensagem, erro, setMensagem, setErro, clearFlash }),
    [mensagem, erro, setMensagem, setErro, clearFlash],
  )

  return <FlashContext.Provider value={value}>{children}</FlashContext.Provider>
}
