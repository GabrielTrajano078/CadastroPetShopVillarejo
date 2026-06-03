export type PageResponse<T> = {
  content: T[]
  totalElements: number
  totalPages: number
  page: number
  size: number
}

const TOKEN_KEY = 'petshop_token'

let onUnauthorized: (() => void) | null = null
let onApiStatusChange: ((online: boolean) => void) | null = null

export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler
}

export function setApiStatusHandler(handler: (online: boolean) => void): void {
  onApiStatusChange = handler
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

export function isApiNetworkError(error: unknown): boolean {
  return error instanceof Error && error.message.includes('conectar à API')
}

async function parseErrorMessage(response: Response): Promise<string> {
  let errorMessage = `Erro ${response.status}`
  if (response.status === 502 || response.status === 503) {
    errorMessage =
      'API indisponível (502). Verifique se o backend Spring Boot está rodando na porta 8080.'
    onApiStatusChange?.(false)
    return errorMessage
  }
  try {
    const body = (await response.json()) as { message?: string; error?: string }
    if (body?.message) {
      errorMessage = body.message
    } else if (body?.error) {
      errorMessage =
        response.status === 403
          ? 'Sem permissão para acessar este recurso.'
          : body.error
    }
  } catch {
    // ignore parse error
  }
  return errorMessage
}

export async function apiRequest<T>(path: string, options?: RequestInit, retries = 1): Promise<T> {
  const prefix = apiBaseUrl() ? `${apiBaseUrl()}/api` : '/api'
  const token = getStoredToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string> | undefined),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  try {
    const response = await fetch(`${prefix}${path}`, {
      ...options,
      headers,
    })

    if (response.status === 401) {
      onUnauthorized?.()
      throw new Error('Sessão expirada. Faça login novamente.')
    }

    if (response.status === 403) {
      const errorMessage = await parseErrorMessage(response)
      if (!token) {
        onUnauthorized?.()
        throw new Error('Sessão expirada. Faça login novamente.')
      }
      // 403 de permissão (ex.: ação só para admin) não deve deslogar o usuário
      throw new Error(
        /acesso negado/i.test(errorMessage)
          ? 'Sem permissão para esta ação.'
          : errorMessage,
      )
    }

    if (!response.ok) {
      const errorMessage = await parseErrorMessage(response)
      throw new Error(errorMessage)
    }

    onApiStatusChange?.(true)

    if (response.status === 204) {
      return null as T
    }

    return response.json() as Promise<T>
  } catch (error) {
    const isNetworkFailure =
      error instanceof TypeError ||
      (error instanceof Error && /failed to fetch|network/i.test(error.message))

    if (isNetworkFailure) {
      onApiStatusChange?.(false)
      if (retries > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, 800))
        return apiRequest<T>(path, options, retries - 1)
      }
      throw new Error(
        'Não foi possível conectar à API. Verifique se o backend está rodando na porta 8080.',
        { cause: error },
      )
    }
    throw error
  }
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
