import { getStoredToken, apiBaseUrl } from '../api/client'

export async function downloadApiFile(path: string, filename: string): Promise<void> {
  const token = getStoredToken()
  const prefix = apiBaseUrl() ? `${apiBaseUrl()}/api` : '/api'
  const response = await fetch(`${prefix}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    throw new Error(`Erro ${response.status} ao baixar arquivo`)
  }
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
