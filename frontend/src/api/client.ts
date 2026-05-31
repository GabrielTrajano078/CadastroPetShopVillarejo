export type PageResponse<T> = {
  content: T[]
  totalElements: number
  totalPages: number
  page: number
  size: number
}

const TOKEN_KEY = 'petshop_token'

let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

export function apiBaseUrl(): string {
  const env = import.meta.env.VITE_API_URL?.trim()
  if (env) return env.replace(/\/$/, '')
  return ''
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const prefix = apiBaseUrl() ? `${apiBaseUrl()}/api` : '/api'
  const token = getStoredToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string> | undefined),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${prefix}${path}`, {
    ...options,
    headers,
  })

  if (response.status === 401) {
    onUnauthorized?.()
    throw new Error('Sessão expirada. Faça login novamente.')
  }

  if (!response.ok) {
    let errorMessage = `Erro ${response.status}`
    try {
      const body = (await response.json()) as { message?: string }
      if (body?.message) errorMessage = body.message
    } catch {
      // ignore parse error
    }
    throw new Error(errorMessage)
  }

  if (response.status === 204) {
    return null as T
  }

  return response.json() as Promise<T>
}

export async function fetchAllPages<T>(path: string): Promise<T[]> {
  const first = await apiRequest<PageResponse<T>>(`${path}?size=500&page=0`)
  if (first.totalPages <= 1) return first.content

  const rest = await Promise.all(
    Array.from({ length: first.totalPages - 1 }, (_, i) =>
      apiRequest<PageResponse<T>>(`${path}?size=500&page=${i + 1}`),
    ),
  )
  return rest.reduce((acc, page) => acc.concat(page.content), first.content)
}
