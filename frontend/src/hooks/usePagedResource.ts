import { useCallback, useEffect, useState } from 'react'
import { apiRequest, type PageResponse } from '../api/client'

export function usePagedResource<T>(
  path: string,
  pageSize = 10,
  deps: unknown[] = [],
  busca = '',
  extraParams: Record<string, string> = {},
) {
  const [items, setItems] = useState<T[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [totalElements, setTotalElements] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    setPage(0)
  }, [busca, path])

  const carregar = useCallback(async () => {
    if (!path) {
      setItems([])
      setTotalPages(1)
      setTotalElements(0)
      setCarregando(false)
      return
    }

    setCarregando(true)
    setErro('')
    try {
      const params = new URLSearchParams({
        page: String(page),
        size: String(pageSize),
      })
      if (busca.trim()) params.set('busca', busca.trim())
      for (const [key, val] of Object.entries(extraParams)) {
        if (val) params.set(key, val)
      }
      const data = await apiRequest<PageResponse<T>>(`${path}?${params}`)
      setItems(data.content)
      setTotalPages(Math.max(1, data.totalPages))
      setTotalElements(data.totalElements)
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao carregar dados.')
    } finally {
      setCarregando(false)
    }
  }, [path, page, pageSize, busca, JSON.stringify(extraParams)])

  useEffect(() => {
    void carregar()
  }, [carregar, ...deps])

  return {
    items,
    page,
    setPage,
    totalPages,
    totalElements,
    carregando,
    erro,
    recarregar: carregar,
  }
}

export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs)
    return () => window.clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
