export function unmask(value: string): string {
  return value.replace(/\D/g, '')
}

export function maskCpf(value: string): string {
  const digits = unmask(value).slice(0, 11)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`
}

export function maskTelefone(value: string): string {
  const digits = unmask(value).slice(0, 11)
  if (digits.length <= 2) return digits.length ? `(${digits}` : ''
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function maskPreco(value: string): string {
  const digits = unmask(value)
  if (!digits) return ''
  const cents = Number(digits)
  return (cents / 100).toFixed(2)
}

export function parsePrecoMasked(value: string): number {
  const digits = unmask(value)
  if (!digits) return 0
  return Number(digits) / 100
}

export function formatPrecoDisplay(preco: number): string {
  return preco.toFixed(2)
}

export function isValidCpf(cpf: string): boolean {
  const digits = unmask(cpf)
  if (digits.length !== 11 || new Set(digits).size === 1) return false

  let sum = 0
  for (let i = 0; i < 9; i++) {
    sum += Number(digits[i]) * (10 - i)
  }
  let firstCheck = 11 - (sum % 11)
  if (firstCheck >= 10) firstCheck = 0
  if (firstCheck !== Number(digits[9])) return false

  sum = 0
  for (let i = 0; i < 10; i++) {
    sum += Number(digits[i]) * (11 - i)
  }
  let secondCheck = 11 - (sum % 11)
  if (secondCheck >= 10) secondCheck = 0
  return secondCheck === Number(digits[10])
}
