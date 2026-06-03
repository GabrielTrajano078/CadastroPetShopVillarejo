export type Role = 'ADMIN' | 'ATENDENTE'

export type Cliente = {
  id: string
  nome: string
  cpf: string
  telefone: string
  cep?: string | null
  endereco: string
  quantidadePets?: number
  criadoPor?: string
  atualizadoPor?: string
}

export type Pet = {
  id: string
  nome: string
  especie: string
  raca: string
  idade: number
  clienteId: string
  fotoUrl?: string | null
  observacoesClinicas?: string | null
  criadoPor?: string
  atualizadoPor?: string
}

export type Servico = {
  id: string
  nome: string
  descricao: string
  preco: number
}

export type Pacote = {
  id: string
  nome: string
  descricao: string
  servicoIds: string[]
  preco: number
}

export type StatusAgendamentoValor = 'AGENDADO' | 'EM_ANDAMENTO' | 'CONCLUIDO' | 'CANCELADO'

export type Agendamento = {
  id: string
  petId: string
  servicoId: string
  dataHora: string
  status: StatusAgendamentoValor
  profissional?: string | null
}

export type FormaPagamento = 'DINHEIRO' | 'PIX' | 'CARTAO' | 'OUTRO'

export type Atendimento = {
  id: string
  petId: string
  servicoId: string
  observacao: string
  realizadoEm: string
  formaPagamento?: FormaPagamento | null
  desconto?: number | null
  pacoteId?: string | null
}

export const FORMAS_PAGAMENTO: { value: FormaPagamento; label: string }[] = [
  { value: 'DINHEIRO', label: 'Dinheiro' },
  { value: 'PIX', label: 'PIX' },
  { value: 'CARTAO', label: 'Cartão' },
  { value: 'OUTRO', label: 'Outro' },
]

export const PROFISSIONAIS_PADRAO = ['Ana', 'Carlos', 'Mariana', 'Roberto']

export type AuthResponse = {
  token: string
  username: string
  role: Role
}

export type Aba = 'dashboard' | 'clientes' | 'pets' | 'servicos' | 'pacotes' | 'agendamentos' | 'historico'

export const ABA_LABELS: Record<Aba, string> = {
  dashboard: 'Dashboard',
  clientes: 'Clientes',
  pets: 'Pets',
  servicos: 'Serviços',
  pacotes: 'Pacotes',
  agendamentos: 'Agenda',
  historico: 'Histórico',
}

export const STATUS_AGENDAMENTO = [
  { value: 'AGENDADO' as const, label: 'Agendado' },
  { value: 'EM_ANDAMENTO' as const, label: 'Em andamento' },
  { value: 'CONCLUIDO' as const, label: 'Concluído' },
  { value: 'CANCELADO' as const, label: 'Cancelado' },
]

export type EdicaoSucessoTipo = 'cliente' | 'pet' | 'servico'

export const EDICAO_SUCESSO_MENSAGEM: Record<EdicaoSucessoTipo, string> = {
  cliente: 'Os dados do cliente foram atualizados com sucesso.',
  pet: 'Os dados do pet foram atualizados com sucesso.',
  servico: 'Os dados do serviço foram atualizados com sucesso.',
}

export function normalizarBusca(texto: string): string {
  return texto.trim().toLowerCase()
}

export function correspondeBusca(texto: string, termo: string): boolean {
  return texto.toLowerCase().includes(termo)
}
