import { unmask } from './masks'

export type EnderecoForm = {
  cep: string
  logradouro: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  uf: string
}

export const enderecoFormVazio = (): EnderecoForm => ({
  cep: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
})

export function maskCep(value: string): string {
  const digits = unmask(value).slice(0, 8)
  if (digits.length <= 5) return digits
  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

export function formatEnderecoCompleto(form: EnderecoForm): string {
  const partes: string[] = []
  const rua = form.logradouro.trim()
  const numero = form.numero.trim()
  if (rua) {
    partes.push(numero ? `${rua}, ${numero}` : rua)
  }
  if (form.complemento.trim()) partes.push(form.complemento.trim())
  const local = [form.bairro.trim(), form.cidade.trim()].filter(Boolean).join(' - ')
  if (local) {
    partes.push(form.uf.trim() ? `${local}/${form.uf.trim()}` : local)
  }
  const cep = maskCep(form.cep)
  if (cep.length === 9) partes.push(`CEP ${cep}`)
  return partes.join(' · ')
}

export function enderecoFormFromCliente(cep?: string | null, endereco?: string | null): EnderecoForm {
  const form = enderecoFormVazio()
  if (cep) form.cep = maskCep(cep)
  if (!endereco?.trim()) return form

  const cepMatch = endereco.match(/CEP\s*(\d{5}-?\d{3})/i)
  if (cepMatch && !form.cep) form.cep = maskCep(cepMatch[1])

  const semCep = endereco.replace(/\s*·?\s*CEP\s*\d{5}-?\d{3}/i, '').trim()
  const segmentos = semCep.split(' · ').map((s) => s.trim()).filter(Boolean)

  if (segmentos[0]) {
    const virgula = segmentos[0].lastIndexOf(',')
    if (virgula > 0) {
      form.logradouro = segmentos[0].slice(0, virgula).trim()
      form.numero = segmentos[0].slice(virgula + 1).trim()
    } else {
      form.logradouro = segmentos[0]
    }
  }
  if (segmentos.length === 4) {
    form.complemento = segmentos[1]
    const local = segmentos[2]
    const ufSplit = local.split('/')
    if (ufSplit.length === 2) {
      const cidadeBairro = ufSplit[0].split(' - ')
      form.bairro = cidadeBairro.length > 1 ? cidadeBairro.slice(0, -1).join(' - ') : ''
      form.cidade = cidadeBairro[cidadeBairro.length - 1] ?? ''
      form.uf = ufSplit[1]
    }
  } else if (segmentos.length === 3) {
    form.complemento = ''
    const local = segmentos[1]
    const ufSplit = local.split('/')
    if (ufSplit.length === 2) {
      const cidadeBairro = ufSplit[0].split(' - ')
      form.bairro = cidadeBairro.length > 1 ? cidadeBairro.slice(0, -1).join(' - ') : ''
      form.cidade = cidadeBairro[cidadeBairro.length - 1] ?? ''
      form.uf = ufSplit[1]
    }
  } else if (segmentos.length === 2) {
    form.logradouro = segmentos[0]
    form.numero = ''
  }

  return form
}

type ViaCepResponse = {
  erro?: boolean
  cep?: string
  logradouro?: string
  bairro?: string
  localidade?: string
  uf?: string
}

export async function buscarEnderecoPorCep(cep: string): Promise<Partial<EnderecoForm>> {
  const digits = unmask(cep)
  if (digits.length !== 8) {
    throw new Error('Informe um CEP com 8 dígitos.')
  }
  const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`)
  if (!response.ok) throw new Error('Não foi possível consultar o CEP.')
  const data = (await response.json()) as ViaCepResponse
  if (data.erro) throw new Error('CEP não encontrado.')
  return {
    cep: maskCep(digits),
    logradouro: data.logradouro ?? '',
    bairro: data.bairro ?? '',
    cidade: data.localidade ?? '',
    uf: data.uf ?? '',
  }
}

export type SugestaoEndereco = {
  id: string
  label: string
  logradouro: string
  bairro: string
  cidade: string
  uf: string
  cep: string
}

type NominatimResult = {
  place_id: number
  display_name: string
  address?: {
    road?: string
    suburb?: string
    neighbourhood?: string
    city?: string
    town?: string
    state?: string
    postcode?: string
  }
}

export async function buscarSugestoesEndereco(termo: string): Promise<SugestaoEndereco[]> {
  const query = termo.trim()
  if (query.length < 4) return []

  const params = new URLSearchParams({
    format: 'json',
    q: query,
    countrycodes: 'br',
    addressdetails: '1',
    limit: '8',
  })

  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'pt-BR',
    },
  })

  if (!response.ok) return []

  const results = (await response.json()) as NominatimResult[]
  return results.map((item) => {
    const addr = item.address ?? {}
    const logradouro = addr.road ?? query
    const bairro = addr.suburb ?? addr.neighbourhood ?? ''
    const cidade = addr.city ?? addr.town ?? ''
    const uf = (addr.state ?? '').slice(0, 2).toUpperCase()
    const cepRaw = (addr.postcode ?? '').replace(/\D/g, '').slice(0, 8)
    return {
      id: String(item.place_id),
      label: item.display_name,
      logradouro,
      bairro,
      cidade,
      uf,
      cep: cepRaw.length === 8 ? maskCep(cepRaw) : '',
    }
  })
}
