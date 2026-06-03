import { apiRequest, type PageResponse } from './client'
import { parseAgendamentoDate } from '../utils/dates'
import type { Agendamento, Pacote, Pet, Servico } from '../types/models'

export async function fetchAgendamentosDoMes(ano: number, mes: number): Promise<Agendamento[]> {
  try {
    return await apiRequest<Agendamento[]>(`/agendamentos/mes?ano=${ano}&mes=${mes}`)
  } catch {
    try {
      const page = await apiRequest<PageResponse<Agendamento>>('/agendamentos?size=500&page=0')
      return page.content.filter((a) => {
        const d = parseAgendamentoDate(a.dataHora)
        return d.getFullYear() === ano && d.getMonth() + 1 === mes
      })
    } catch {
      return []
    }
  }
}

export type DadosAgendaBase = {
  pets: Pet[]
  servicos: Servico[]
  pacotes: Pacote[]
  erro: string | null
}

export async function fetchDadosAgendaBase(): Promise<DadosAgendaBase> {
  const [petsResult, servicosResult, pacotesResult] = await Promise.allSettled([
    apiRequest<PageResponse<Pet>>('/pets?size=200&page=0'),
    apiRequest<PageResponse<Servico>>('/servicos?size=200&page=0'),
    apiRequest<PageResponse<Pacote>>('/pacotes?size=200&page=0'),
  ])

  const pets = petsResult.status === 'fulfilled' ? petsResult.value.content : []
  const servicos = servicosResult.status === 'fulfilled' ? servicosResult.value.content : []
  const pacotes = pacotesResult.status === 'fulfilled' ? pacotesResult.value.content : []

  const petsErro =
    petsResult.status === 'rejected'
      ? petsResult.reason instanceof Error
        ? petsResult.reason.message
        : 'Erro ao carregar pets.'
      : null
  const servicosErro =
    servicosResult.status === 'rejected'
      ? servicosResult.reason instanceof Error
        ? servicosResult.reason.message
        : 'Erro ao carregar serviços.'
      : null

  let erro: string | null = null
  if (pets.length === 0 && servicos.length === 0) {
    erro = petsErro ?? servicosErro ?? 'Não foi possível carregar pets e serviços.'
  } else if (pets.length === 0 && petsErro) {
    erro = petsErro
  } else if (servicos.length === 0 && servicosErro) {
    erro = servicosErro
  }

  return { pets, servicos, pacotes, erro }
}
