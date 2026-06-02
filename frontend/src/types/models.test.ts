import { describe, expect, it } from 'vitest'
import { correspondeBusca, normalizarBusca } from './models'

describe('busca local', () => {
  it('normaliza termo com trim e minúsculas', () => {
    expect(normalizarBusca('  Rex ')).toBe('rex')
  })

  it('encontra correspondência parcial', () => {
    expect(correspondeBusca('Golden Retriever', 'golden')).toBe(true)
    expect(correspondeBusca('Golden Retriever', 'gato')).toBe(false)
  })
})
