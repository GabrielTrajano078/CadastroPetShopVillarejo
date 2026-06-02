export function validateRequired(fields: Record<string, string>, labels: Record<string, string>): string | null {
  for (const [key, value] of Object.entries(fields)) {
    if (!value.trim()) {
      return `${labels[key] ?? key} é obrigatório.`
    }
  }
  return null
}

export function validateTelefone(telefone: string): string | null {
  const digits = telefone.replace(/\D/g, '')
  if (digits.length < 10) {
    return 'Telefone inválido. Informe DDD + número.'
  }
  return null
}

export function validatePreco(preco: number): string | null {
  if (!Number.isFinite(preco) || preco <= 0) {
    return 'Preço deve ser maior que zero.'
  }
  return null
}
