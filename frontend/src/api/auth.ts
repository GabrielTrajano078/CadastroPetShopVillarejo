import type { AuthResponse, Role } from '../types/models'
import { apiBaseUrl } from './client'

async function authRequest<T>(path: string, body: unknown): Promise<T> {
  const prefix = apiBaseUrl() ? `${apiBaseUrl()}/api` : '/api'
  const response = await fetch(`${prefix}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    let errorMessage = `Erro ${response.status}`
    try {
      const data = (await response.json()) as { message?: string }
      if (data?.message) errorMessage = data.message
    } catch {
      // ignore
    }
    throw new Error(errorMessage)
  }

  return response.json() as Promise<T>
}

export async function login(username: string, password: string): Promise<AuthResponse> {
  return authRequest<AuthResponse>('/auth/login', { username, password })
}

export async function register(
  username: string,
  password: string,
  role: Role = 'ATENDENTE',
): Promise<AuthResponse> {
  return authRequest<AuthResponse>('/auth/register', { username, password, role })
}
