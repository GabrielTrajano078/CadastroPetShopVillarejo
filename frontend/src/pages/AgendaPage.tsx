import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { apiRequest, type PageResponse } from '../api/client'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { IconeEditar } from '../components/ui/IconeEditar'
import { LoadingButton } from '../components/ui/LoadingButton'
import { Modal } from '../components/ui/Modal'
import { Skeleton } from '../components/ui/Skeleton'
import { StatusSelect } from '../components/ui/StatusSelect'
import { useFlash } from '../context/FlashContext'
import { useRefresh } from '../context/RefreshContext'
import {
  FORMAS_PAGAMENTO,
  PROFISSIONAIS_PADRAO,
  STATUS_AGENDAMENTO,
  type Agendamento,
  type FormaPagamento,
  type Pacote,
  type Pet,
  type Servico,
  type StatusAgendamentoValor,
} from '../types/models'
import {
  combinarDataHora,
  dataMinimaAgendamento,
  dateKey,
  formatDateShort,
  formatDateTime,
  getWeekDays,
  isSameDay,
  isToday,
  parseAgendamentoDate,
  splitDateTime,
  toIsoDateTime,
} from '../utils/dates'

type ConfirmExcluirAgendamento = { id: string; nomePet: string } | null

type AgendaPageProps = {
  filtroDataInicial?: string
  onAbrirFichaPet?: (petId: string) => void
}

export function AgendaPage({ filtroDataInicial, onAbrirFichaPet }: AgendaPageProps) {
  const { setMensagem, setErro } = useFlash()
  const { version, refreshAll } = useRefresh()
  const [pets, setPets] = useState<Pet[]>([])
  const [servicos, setServicos] = useState<Servico[]>([])
  const [pacotes, setPacotes] = useState<Pacote[]>([])
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([])
  const [agendamentoForm, setAgendamentoForm] = useState({
    petId: '',
    servicoId: '',
    data: '',
    hora: '09:00',
    profissional: PROFISSIONAIS_PADRAO[0],
  })
  const [atendimentoForm, setAtendimentoForm] = useState({
    petId: '',
    servicoId: '',
    observacao: '',
    formaPagamento: 'PIX' as FormaPagamento,
    desconto: 0,
    pacoteId: '',
  })
  const [filtroStatus, setFiltroStatus] = useState<string>('')
  const [filtroData, setFiltroData] = useState(filtroDataInicial ?? '')
  const [filtroPetId, setFiltroPetId] = useState('')
  const [semanaBase, setSemanaBase] = useState(() => new Date())
  const [salvando, setSalvando] = useState(false)
  const [carregando, setCarregando] = useState(true)
  const [verAgendaDia, setVerAgendaDia] = useState(false)
  const [agendaDia, setAgendaDia] = useState<Agendamento[]>([])
  const [agendamentoEditandoId, setAgendamentoEditandoId] = useState<string | null>(null)
  const [agendamentoEditForm, setAgendamentoEditForm] = useState({
    petId: '',
    servicoId: '',
    data: '',
    hora: '09:00',
    profissional: PROFISSIONAIS_PADRAO[0],
    status: 'AGENDADO' as StatusAgendamentoValor,
  })
  const [mesBase, setMesBase] = useState(() => new Date())
  const [confirmExcluir, setConfirmExcluir] = useState<ConfirmExcluirAgendamento>(null)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        const [petsPage, servicosPage, pacotesPage] = await Promise.all([
          apiRequest<PageResponse<Pet>>('/pets?size=200&page=0'),
          apiRequest<PageResponse<Servico>>('/servicos?size=200&page=0'),
          apiRequest<PageResponse<Pacote>>('/pacotes?size=200&page=0'),
        ])
        if (ativo) {
          setPets(petsPage.content)
          setServicos(servicosPage.content)
          setPacotes(pacotesPage.content)
        }
      } catch (requestError) {
        if (ativo) setErro(requestError instanceof Error ? requestError.message : 'Erro ao carregar agenda.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    void carregar()
    return () => {
      ativo = false
    }
  }, [setErro, version])

  useEffect(() => {
    let ativo = true
    async function carregarMes() {
      try {
        const lista = await apiRequest<Agendamento[]>(
          `/agendamentos/mes?ano=${mesBase.getFullYear()}&mes=${mesBase.getMonth() + 1}`,
        )
        if (ativo) setAgendamentos(lista)
      } catch (requestError) {
        if (ativo) setErro(requestError instanceof Error ? requestError.message : 'Erro ao carregar calendário.')
      }
    }
    void carregarMes()
    return () => {
      ativo = false
    }
  }, [mesBase, setErro, version])

  useEffect(() => {
    if (filtroDataInicial) setFiltroData(filtroDataInicial)
  }, [filtroDataInicial])

  const dataDia = filtroData || dateKey(new Date())

  useEffect(() => {
    if (!verAgendaDia) return
    let ativo = true
    async function carregarDia() {
      try {
        const lista = await apiRequest<Agendamento[]>(
          `/agendamentos/dia?data=${encodeURIComponent(dataDia)}`,
        )
        if (ativo) setAgendaDia(lista)
      } catch (requestError) {
        if (ativo) setErro(requestError instanceof Error ? requestError.message : 'Erro ao carregar dia.')
      }
    }
    void carregarDia()
    return () => {
      ativo = false
    }
  }, [verAgendaDia, dataDia, setErro, version])

  const diasSemana = useMemo(() => getWeekDays(semanaBase), [semanaBase])

  const agendamentosFiltrados = useMemo(() => {
    return agendamentos.filter((a) => {
      if (filtroStatus && a.status !== filtroStatus) return false
      if (filtroPetId && a.petId !== filtroPetId) return false
      if (filtroData) {
        const dataAg = parseAgendamentoDate(a.dataHora)
        const [y, m, d] = filtroData.split('-').map(Number)
        const dataFiltro = new Date(y, m - 1, d)
        if (!isSameDay(dataAg, dataFiltro)) return false
      }
      return true
    })
  }, [agendamentos, filtroStatus, filtroData, filtroPetId])

  const contagemPorDia = useMemo(() => {
    const map = new Map<string, number>()
    for (const dia of diasSemana) {
      map.set(dateKey(dia), 0)
    }
    for (const a of agendamentos) {
      const data = parseAgendamentoDate(a.dataHora)
      const key = dateKey(data)
      if (map.has(key)) {
        map.set(key, (map.get(key) ?? 0) + 1)
      }
    }
    return map
  }, [agendamentos, diasSemana])

  function nomePet(petId: string): string {
    return pets.find((p) => p.id === petId)?.nome ?? petId
  }

  function nomeServico(servicoId: string): string {
    return servicos.find((s) => s.id === servicoId)?.nome ?? servicoId
  }

  async function cadastrarAgendamento(event: FormEvent) {
    event.preventDefault()
    setErro('')
    if (!agendamentoForm.data || !agendamentoForm.hora) {
      setErro('Informe a data e o horário do agendamento.')
      return
    }
    setSalvando(true)
    try {
      const novo = await apiRequest<Agendamento>('/agendamentos', {
        method: 'POST',
        body: JSON.stringify({
          petId: agendamentoForm.petId,
          servicoId: agendamentoForm.servicoId,
          dataHora: toIsoDateTime(combinarDataHora(agendamentoForm.data, agendamentoForm.hora)),
          profissional: agendamentoForm.profissional,
        }),
      })
      setAgendamentos((prev) => [...prev, novo])
      setAgendamentoForm({
        petId: '',
        servicoId: '',
        data: '',
        hora: '09:00',
        profissional: PROFISSIONAIS_PADRAO[0],
      })
      setMensagem('Agendamento criado com sucesso.')
      refreshAll()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao criar agendamento.')
    } finally {
      setSalvando(false)
    }
  }

  async function enviarLembrete(agendamentoId: string) {
    try {
      const result = await apiRequest<{ whatsappLink?: string; mensagem?: string }>(
        `/notificacoes/lembrete/${encodeURIComponent(agendamentoId)}`,
        { method: 'POST' },
      )
      if (result.whatsappLink) {
        window.open(result.whatsappLink, '_blank', 'noopener,noreferrer')
      }
      setMensagem('Link do WhatsApp gerado para o lembrete.')
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao enviar lembrete.')
    }
  }

  async function registrarAtendimento(event: FormEvent) {
    event.preventDefault()
    setErro('')
    setSalvando(true)
    try {
      await apiRequest('/atendimentos', {
        method: 'POST',
        body: JSON.stringify({
          petId: atendimentoForm.petId,
          servicoId: atendimentoForm.servicoId,
          observacao: atendimentoForm.observacao,
          formaPagamento: atendimentoForm.formaPagamento,
          desconto: atendimentoForm.desconto || 0,
          pacoteId: atendimentoForm.pacoteId || undefined,
        }),
      })
      setAtendimentoForm({
        petId: '',
        servicoId: '',
        observacao: '',
        formaPagamento: 'PIX',
        desconto: 0,
        pacoteId: '',
      })
      setMensagem('Atendimento registrado com sucesso.')
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao registrar atendimento.')
    } finally {
      setSalvando(false)
    }
  }

  function iniciarEdicaoAgendamento(agendamento: Agendamento) {
    const { data, hora } = splitDateTime(agendamento.dataHora)
    setAgendamentoEditandoId(agendamento.id)
    setAgendamentoEditForm({
      petId: agendamento.petId,
      servicoId: agendamento.servicoId,
      data,
      hora,
      profissional: agendamento.profissional ?? PROFISSIONAIS_PADRAO[0],
      status: agendamento.status,
    })
  }

  function fecharEdicaoAgendamento() {
    setAgendamentoEditandoId(null)
  }

  async function salvarEdicaoAgendamento(event: FormEvent) {
    event.preventDefault()
    if (!agendamentoEditandoId) return
    setSalvando(true)
    try {
      const atualizado = await apiRequest<Agendamento>(
        `/agendamentos/${encodeURIComponent(agendamentoEditandoId)}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            petId: agendamentoEditForm.petId,
            servicoId: agendamentoEditForm.servicoId,
            dataHora: toIsoDateTime(
              combinarDataHora(agendamentoEditForm.data, agendamentoEditForm.hora),
            ),
            profissional: agendamentoEditForm.profissional,
            status: agendamentoEditForm.status,
          }),
        },
      )
      setAgendamentos((prev) => prev.map((a) => (a.id === agendamentoEditandoId ? atualizado : a)))
      fecharEdicaoAgendamento()
      setMensagem('Agendamento atualizado.')
      refreshAll()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao atualizar agendamento.')
    } finally {
      setSalvando(false)
    }
  }

  async function excluirAgendamentoConfirmado() {
    if (!confirmExcluir) return
    const id = confirmExcluir.id
    setConfirmExcluir(null)
    try {
      await apiRequest(`/agendamentos/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setAgendamentos((prev) => prev.filter((a) => a.id !== id))
      setMensagem('Agendamento removido.')
      refreshAll()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao excluir agendamento.')
    }
  }

  async function atualizarStatusAgendamento(agendamentoId: string, status: StatusAgendamentoValor) {
    setErro('')
    try {
      const atualizado = await apiRequest<Agendamento>(
        `/agendamentos/${encodeURIComponent(agendamentoId)}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        },
      )
      setAgendamentos((prev) => prev.map((a) => (a.id === agendamentoId ? atualizado : a)))
    } catch (requestError) {
      setErro(
        requestError instanceof Error ? requestError.message : 'Erro ao atualizar status do agendamento.',
      )
    }
  }

  function selecionarDiaCalendario(dia: Date) {
    setFiltroData(dateKey(dia))
  }

  function semanaAnterior() {
    const d = new Date(semanaBase)
    d.setDate(d.getDate() - 7)
    setSemanaBase(d)
  }

  function proximaSemana() {
    const d = new Date(semanaBase)
    d.setDate(d.getDate() + 7)
    setSemanaBase(d)
  }

  if (carregando) {
    return <Skeleton lines={6} />
  }

  return (
    <>
    <section className="content-grid">
      <form className="card panel-card panel-card--form form-grid" onSubmit={cadastrarAgendamento}>
        <h2 className="panel-card-title">Novo agendamento</h2>
        <p className="panel-card-lead">
          Escolha pet, serviço, data e horário. O status pode ser alterado depois na agenda.
        </p>
        <label className="panel-field-label">
          Pet
          <select
            className="panel-input"
            value={agendamentoForm.petId}
            onChange={(event) => setAgendamentoForm({ ...agendamentoForm, petId: event.target.value })}
            required
          >
            <option value="">Selecione</option>
            {pets.map((pet) => (
              <option key={pet.id} value={pet.id}>
                {pet.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="panel-field-label">
          Serviço
          <select
            className="panel-input"
            value={agendamentoForm.servicoId}
            onChange={(event) => setAgendamentoForm({ ...agendamentoForm, servicoId: event.target.value })}
            required
          >
            <option value="">Selecione</option>
            {servicos.map((servico) => (
              <option key={servico.id} value={servico.id}>
                {servico.nome}
              </option>
            ))}
          </select>
        </label>
        <div className="panel-datetime-row">
          <label className="panel-field-label">
            Data
            <input
              className="panel-input"
              type="date"
              min={dataMinimaAgendamento()}
              value={agendamentoForm.data}
              onChange={(event) => setAgendamentoForm({ ...agendamentoForm, data: event.target.value })}
              required
            />
          </label>
          <label className="panel-field-label">
            Horário
            <input
              className="panel-input"
              type="time"
              step={900}
              value={agendamentoForm.hora}
              onChange={(event) => setAgendamentoForm({ ...agendamentoForm, hora: event.target.value })}
              required
            />
          </label>
        </div>
        <label className="panel-field-label">
          Profissional
          <select
            className="panel-input"
            value={agendamentoForm.profissional}
            onChange={(event) =>
              setAgendamentoForm({ ...agendamentoForm, profissional: event.target.value })
            }
          >
            {PROFISSIONAIS_PADRAO.map((nome) => (
              <option key={nome} value={nome}>
                {nome}
              </option>
            ))}
          </select>
        </label>
        <LoadingButton loading={salvando} loadingLabel="Agendando…">
          Agendar serviço
        </LoadingButton>
      </form>

      <div className="card panel-card panel-card--form form-grid">
        <h2 className="panel-card-title">Registrar atendimento</h2>
        <p className="panel-card-lead">Marque o que já foi realizado e anote observações.</p>
        <form className="form-grid" onSubmit={registrarAtendimento}>
          <label className="panel-field-label">
            Pet
            <select
              className="panel-input"
              value={atendimentoForm.petId}
              onChange={(event) => setAtendimentoForm({ ...atendimentoForm, petId: event.target.value })}
              required
            >
              <option value="">Selecione</option>
              {pets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="panel-field-label">
            Serviço
            <select
              className="panel-input"
              value={atendimentoForm.servicoId}
              onChange={(event) => setAtendimentoForm({ ...atendimentoForm, servicoId: event.target.value })}
              required
            >
              <option value="">Selecione</option>
              {servicos.map((servico) => (
                <option key={servico.id} value={servico.id}>
                  {servico.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="panel-field-label">
            Pacote promocional <span className="panel-optional">(opcional)</span>
            <select
              className="panel-input"
              value={atendimentoForm.pacoteId}
              onChange={(event) => setAtendimentoForm({ ...atendimentoForm, pacoteId: event.target.value })}
            >
              <option value="">Sem pacote</option>
              {pacotes
                .filter(
                  (p) =>
                    !atendimentoForm.servicoId || p.servicoIds.includes(atendimentoForm.servicoId),
                )
                .map((pacote) => (
                  <option key={pacote.id} value={pacote.id}>
                    {pacote.nome} — R$ {pacote.preco.toFixed(2)}
                  </option>
                ))}
            </select>
          </label>
          <label className="panel-field-label">
            Observação
            <textarea
              className="panel-input panel-input--textarea"
              rows={3}
              value={atendimentoForm.observacao}
              onChange={(event) => setAtendimentoForm({ ...atendimentoForm, observacao: event.target.value })}
            />
          </label>
          <label className="panel-field-label">
            Forma de pagamento
            <select
              className="panel-input"
              value={atendimentoForm.formaPagamento}
              onChange={(event) =>
                setAtendimentoForm({
                  ...atendimentoForm,
                  formaPagamento: event.target.value as FormaPagamento,
                })
              }
            >
              {FORMAS_PAGAMENTO.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
          <label className="panel-field-label">
            Desconto (R$)
            <input
              className="panel-input"
              type="number"
              min={0}
              step="0.01"
              value={atendimentoForm.desconto}
              onChange={(event) =>
                setAtendimentoForm({ ...atendimentoForm, desconto: Number(event.target.value) })
              }
            />
          </label>
          <LoadingButton
            className="panel-submit panel-submit--secondary"
            loading={salvando}
            loadingLabel="Registrando…"
          >
            Registrar atendimento
          </LoadingButton>
        </form>
      </div>

      <div className="card panel-card full-width">
        <div className="panel-card-toolbar">
          <h2 className="panel-card-title panel-card-title--plain">Calendário mensal</h2>
          <div className="calendar-nav">
            <button
              type="button"
              className="panel-cancel-btn"
              onClick={() => {
                const d = new Date(mesBase)
                d.setMonth(d.getMonth() - 1)
                setMesBase(d)
              }}
            >
              ← Mês
            </button>
            <button
              type="button"
              className="panel-cancel-btn"
              onClick={() => setMesBase(new Date())}
            >
              Hoje
            </button>
            <button
              type="button"
              className="panel-cancel-btn"
              onClick={() => {
                const d = new Date(mesBase)
                d.setMonth(d.getMonth() + 1)
                setMesBase(d)
              }}
            >
              Mês →
            </button>
          </div>
        </div>
        <div className="calendar-month-grid">
          {Array.from({ length: 35 }, (_, i) => {
            const start = new Date(mesBase.getFullYear(), mesBase.getMonth(), 1)
            const offset = start.getDay() === 0 ? 6 : start.getDay() - 1
            const dia = new Date(start)
            dia.setDate(1 - offset + i)
            const key = dateKey(dia)
            const noMes = dia.getMonth() === mesBase.getMonth()
            const count = agendamentos.filter((a) => isSameDay(parseAgendamentoDate(a.dataHora), dia)).length
            return (
              <button
                key={key + i}
                type="button"
                className={
                  filtroData === key
                    ? 'calendar-day calendar-day--selected calendar-day--mini'
                    : noMes
                      ? 'calendar-day calendar-day--mini'
                      : 'calendar-day calendar-day--mini calendar-day--muted'
                }
                onClick={() => {
                  setFiltroData(key)
                  setVerAgendaDia(false)
                }}
              >
                <span>{dia.getDate()}</span>
                {count > 0 && <small>{count}</small>}
              </button>
            )
          })}
        </div>
      </div>

      <div className="card panel-card full-width">
        <div className="panel-card-toolbar">
          <h2 className="panel-card-title panel-card-title--plain">Calendário semanal</h2>
          <div className="calendar-nav">
            <button type="button" className="panel-cancel-btn" onClick={semanaAnterior}>
              ← Anterior
            </button>
            <button type="button" className="panel-cancel-btn" onClick={() => setSemanaBase(new Date())}>
              Hoje
            </button>
            <button type="button" className="panel-cancel-btn" onClick={proximaSemana}>
              Próxima →
            </button>
          </div>
        </div>
        <div className="calendar-week">
          {diasSemana.map((dia) => {
            const key = dateKey(dia)
            const count = contagemPorDia.get(key) ?? 0
            const selected = filtroData === key
            return (
              <button
                key={key}
                type="button"
                className={
                  selected
                    ? 'calendar-day calendar-day--selected'
                    : isToday(dia)
                      ? 'calendar-day calendar-day--today'
                      : 'calendar-day'
                }
                onClick={() => selecionarDiaCalendario(dia)}
              >
                <span className="calendar-day-label">{formatDateShort(dia)}</span>
                <span className="calendar-day-count">{count}</span>
                {count > 0 && (
                  <span className="calendar-day-dots" aria-hidden>
                    {Array.from({ length: Math.min(count, 5) }).map((_, i) => (
                      <span key={i} className="calendar-dot" />
                    ))}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="card panel-card full-width">
        <div className="panel-card-toolbar">
          <h2 className="panel-card-title panel-card-title--plain">Agenda do dia</h2>
          <div className="agenda-view-toggle">
            <button
              type="button"
              className={verAgendaDia ? 'panel-tab panel-tab--active' : 'panel-tab'}
              onClick={() => setVerAgendaDia(true)}
            >
              Visão do dia
            </button>
            <button
              type="button"
              className={!verAgendaDia ? 'panel-tab panel-tab--active' : 'panel-tab'}
              onClick={() => setVerAgendaDia(false)}
            >
              Lista filtrada
            </button>
          </div>
        </div>
        {verAgendaDia ? (
          agendaDia.length === 0 ? (
            <EmptyState
              title="Nenhum agendamento neste dia"
              description={`Data: ${dataDia.split('-').reverse().join('/')}`}
            />
          ) : (
            <ul className="panel-data-list">
              {agendaDia.map((agendamento) => (
                <li key={agendamento.id} className="panel-data-row panel-data-row--actions">
                  <div className="panel-data-row-body">
                    <div className="panel-data-row-main">
                      <span className="panel-data-name">{nomePet(agendamento.petId)}</span>
                      <span className="panel-data-chip">{nomeServico(agendamento.servicoId)}</span>
                    </div>
                    <div className="panel-data-meta">{formatDateTime(agendamento.dataHora)}</div>
                  </div>
                  <StatusSelect
                    value={agendamento.status}
                    onChange={(status) => void atualizarStatusAgendamento(agendamento.id, status)}
                    ariaLabel={`Status do agendamento de ${nomePet(agendamento.petId)}`}
                  />
                </li>
              ))}
            </ul>
          )
        ) : null}
      </div>

      <div className="card panel-card full-width">
        <div className="panel-card-toolbar">
          <h2 className="panel-card-title panel-card-title--plain">Agenda</h2>
          <span className="panel-badge">{agendamentosFiltrados.length}</span>
        </div>

        <div className="agenda-filters form-grid">
          <label className="panel-field-label">
            Status
            <select
              className="panel-input"
              value={filtroStatus}
              onChange={(event) => setFiltroStatus(event.target.value)}
            >
              <option value="">Todos</option>
              {STATUS_AGENDAMENTO.map((opcao) => (
                <option key={opcao.value} value={opcao.value}>
                  {opcao.label}
                </option>
              ))}
            </select>
          </label>
          <label className="panel-field-label">
            Data
            <input
              className="panel-input"
              type="date"
              value={filtroData}
              onChange={(event) => setFiltroData(event.target.value)}
            />
          </label>
          <label className="panel-field-label">
            Pet
            <select
              className="panel-input"
              value={filtroPetId}
              onChange={(event) => setFiltroPetId(event.target.value)}
            >
              <option value="">Todos</option>
              {pets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.nome}
                </option>
              ))}
            </select>
          </label>
          {(filtroStatus || filtroData || filtroPetId) && (
            <button
              type="button"
              className="panel-cancel-btn agenda-clear-filters"
              onClick={() => {
                setFiltroStatus('')
                setFiltroData('')
                setFiltroPetId('')
              }}
            >
              Limpar filtros
            </button>
          )}
        </div>

        {!verAgendaDia && agendamentosFiltrados.length === 0 ? (
          <EmptyState title="Nenhum agendamento" description="Ajuste os filtros ou crie um novo agendamento." />
        ) : !verAgendaDia ? (
          <ul className="panel-data-list">
            {agendamentosFiltrados.map((agendamento) => (
              <li key={agendamento.id} className="panel-data-row panel-data-row--actions">
                <div className="panel-data-row-body">
                  <div className="panel-data-row-main">
                    <span className="panel-data-name">{nomePet(agendamento.petId)}</span>
                    <span className="panel-data-chip">{nomeServico(agendamento.servicoId)}</span>
                  </div>
                  <div className="panel-data-meta panel-data-meta--split">
                    <span>{formatDateTime(agendamento.dataHora)}</span>
                    <StatusSelect
                      value={agendamento.status}
                      onChange={(status) => void atualizarStatusAgendamento(agendamento.id, status)}
                      ariaLabel={`Status do agendamento de ${nomePet(agendamento.petId)}`}
                    />
                  </div>
                </div>
                <div className="panel-row-actions">
                  {onAbrirFichaPet && (
                    <button
                      type="button"
                      className="panel-cancel-btn panel-row-btn-mini"
                      onClick={() => onAbrirFichaPet(agendamento.petId)}
                    >
                      Ficha
                    </button>
                  )}
                  <button
                    type="button"
                    className="panel-cancel-btn panel-row-btn-mini"
                    onClick={() => void enviarLembrete(agendamento.id)}
                  >
                    Lembrete
                  </button>
                  <button
                    type="button"
                    className="panel-edit-btn"
                    title="Editar agendamento"
                    aria-label={`Editar agendamento de ${nomePet(agendamento.petId)}`}
                    onClick={() => iniciarEdicaoAgendamento(agendamento)}
                  >
                    <IconeEditar />
                  </button>
                  <button
                    type="button"
                    className="panel-delete-btn"
                    title="Excluir agendamento"
                    aria-label={`Excluir agendamento de ${nomePet(agendamento.petId)}`}
                    onClick={() =>
                      setConfirmExcluir({ id: agendamento.id, nomePet: nomePet(agendamento.petId) })
                    }
                  >
                    ×
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>

    <Modal
      open={!!agendamentoEditandoId}
      onClose={fecharEdicaoAgendamento}
      title="Editar agendamento"
      lead="Remarque ou altere pet, serviço e horário."
      titleId="modal-editar-agendamento"
    >
      <form className="panel-modal-form form-grid" onSubmit={salvarEdicaoAgendamento}>
        <label className="panel-field-label">
          Pet
          <select
            className="panel-input"
            value={agendamentoEditForm.petId}
            onChange={(e) => setAgendamentoEditForm({ ...agendamentoEditForm, petId: e.target.value })}
            required
          >
            {pets.map((pet) => (
              <option key={pet.id} value={pet.id}>
                {pet.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="panel-field-label">
          Serviço
          <select
            className="panel-input"
            value={agendamentoEditForm.servicoId}
            onChange={(e) => setAgendamentoEditForm({ ...agendamentoEditForm, servicoId: e.target.value })}
            required
          >
            {servicos.map((servico) => (
              <option key={servico.id} value={servico.id}>
                {servico.nome}
              </option>
            ))}
          </select>
        </label>
        <div className="panel-datetime-row">
          <label className="panel-field-label">
            Data
            <input
              className="panel-input"
              type="date"
              value={agendamentoEditForm.data}
              onChange={(e) => setAgendamentoEditForm({ ...agendamentoEditForm, data: e.target.value })}
              required
            />
          </label>
          <label className="panel-field-label">
            Horário
            <input
              className="panel-input"
              type="time"
              step={900}
              value={agendamentoEditForm.hora}
              onChange={(e) => setAgendamentoEditForm({ ...agendamentoEditForm, hora: e.target.value })}
              required
            />
          </label>
        </div>
        <label className="panel-field-label">
          Profissional
          <select
            className="panel-input"
            value={agendamentoEditForm.profissional}
            onChange={(e) =>
              setAgendamentoEditForm({ ...agendamentoEditForm, profissional: e.target.value })
            }
          >
            {PROFISSIONAIS_PADRAO.map((nome) => (
              <option key={nome} value={nome}>
                {nome}
              </option>
            ))}
          </select>
        </label>
        <label className="panel-field-label">
          Status
          <select
            className="panel-input"
            value={agendamentoEditForm.status}
            onChange={(e) =>
              setAgendamentoEditForm({
                ...agendamentoEditForm,
                status: e.target.value as StatusAgendamentoValor,
              })
            }
          >
            {STATUS_AGENDAMENTO.map((opcao) => (
              <option key={opcao.value} value={opcao.value}>
                {opcao.label}
              </option>
            ))}
          </select>
        </label>
        <div className="panel-form-actions">
          <LoadingButton loading={salvando} loadingLabel="Salvando…">
            Salvar alterações
          </LoadingButton>
          <button type="button" className="panel-cancel-btn" onClick={fecharEdicaoAgendamento}>
            Cancelar
          </button>
        </div>
      </form>
    </Modal>

    <ConfirmDialog
      open={!!confirmExcluir}
      title="Excluir agendamento"
      message={
        confirmExcluir ? `Remover o agendamento de ${confirmExcluir.nomePet}?` : ''
      }
      confirmLabel="Excluir"
      onConfirm={() => void excluirAgendamentoConfirmado()}
      onCancel={() => setConfirmExcluir(null)}
      destructive
    />
    </>
  )
}
