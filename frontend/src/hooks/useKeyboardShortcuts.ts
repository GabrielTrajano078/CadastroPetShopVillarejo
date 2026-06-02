import { useEffect } from 'react'

type ShortcutHandler = {
  key: string
  ctrl?: boolean
  action: () => void
}

export function useKeyboardShortcuts(handlers: ShortcutHandler[], enabled = true): void {
  useEffect(() => {
    if (!enabled) return

    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const tag = target?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        if (event.key !== 'Escape') return
      }

      for (const handler of handlers) {
        const ctrlOk = handler.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey
        if (ctrlOk && event.key.toLowerCase() === handler.key.toLowerCase()) {
          event.preventDefault()
          handler.action()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handlers, enabled])
}
