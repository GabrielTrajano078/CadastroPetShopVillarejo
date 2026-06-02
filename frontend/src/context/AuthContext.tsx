import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import * as authApi from '../api/auth'
import { setStoredToken, setUnauthorizedHandler } from '../api/client'
import type { Role } from '../types/models'

const USERNAME_KEY = 'petshop_username'
const ROLE_KEY = 'petshop_role'

type AuthContextValue = {
  token: string | null
  username: string | null
  role: Role | null
  login: (username: string, password: string) => Promise<void>
  register: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function persistAuth(token: string, username: string, role: Role): void {
  setStoredToken(token)
  localStorage.setItem(USERNAME_KEY, username)
  localStorage.setItem(ROLE_KEY, role)
}

function clearAuth(): void {
  setStoredToken(null)
  localStorage.removeItem(USERNAME_KEY)
  localStorage.removeItem(ROLE_KEY)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('petshop_token'))
  const [username, setUsername] = useState<string | null>(() => localStorage.getItem(USERNAME_KEY))
  const [role, setRole] = useState<Role | null>(() => {
    const stored = localStorage.getItem(ROLE_KEY)
    return stored === 'ADMIN' || stored === 'ATENDENTE' ? stored : null
  })

  const logout = useCallback(() => {
    clearAuth()
    setToken(null)
    setUsername(null)
    setRole(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(() => {})
  }, [logout])

  const login = useCallback(async (user: string, password: string) => {
    const response = await authApi.login(user, password)
    persistAuth(response.token, response.username, response.role)
    setToken(response.token)
    setUsername(response.username)
    setRole(response.role)
  }, [])

  const register = useCallback(async (user: string, password: string) => {
    const response = await authApi.register(user, password, 'ATENDENTE')
    persistAuth(response.token, response.username, response.role)
    setToken(response.token)
    setUsername(response.username)
    setRole(response.role)
  }, [])

  const value = useMemo(
    () => ({ token, username, role, login, register, logout }),
    [token, username, role, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}

export function roleLabel(role: Role | null): string {
  if (role === 'ADMIN') return 'Administrador'
  if (role === 'ATENDENTE') return 'Atendente'
  return ''
}

export function isAdmin(role: Role | null): boolean {
  return role === 'ADMIN'
}
