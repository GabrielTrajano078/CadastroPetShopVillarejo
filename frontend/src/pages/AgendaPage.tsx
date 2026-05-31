import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { apiRequest, fetchAllPages } from '../api/client'
import { LoadingButton } from '../components/ui/LoadingButton'
import { StatusSelect } from '../components/ui/StatusSelect'
import { useFlash } from '../context/FlashContext'
import {
  STATUS_AGENDAMENTO,
  type Agendamento,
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
  toIsoDateTime,
} from '../utils/dates'

export function AgendaPage() {
  const { setMensagem, setErro } = useFlash()
  const [pets, setPets] = useState<Pet[]>([])
  const [servicos, setServicos] = useState<Servico[]>([])
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([])
  const [agendamentoForm, setAgendamentoForm] = useState({
    petId: '',
    servicoId: '',
    data: '',
    hora: '09:00',
  })
  const [atendimentoForm, setAtendimentoForm] = useState({ petId: '', servicoId: '', observacao: '' })
  const [filtroStatus, setFiltroStatus] = useState<string>('')
  const [filtroData, setFiltroData] = useState('')
  const [filtroPetId, setFiltroPetId] = useState('')
  const [semanaBase, setSemanaBase] = useState(() => new Date())
  const [salvando, setSalvando] = useState(false)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        const [petsData, servicosData, agendamentosData] = await Promise.all([
          fetchAllPages<Pet>('/pets'),
          fetchAllPages<Servico>('/servicos'),
          fetchAllPages<Agendamento>('/agendamentos'),
        ])
        if (ativo) {
          setPets(petsData)
          setServicos(servicosData)
          setAgendamentos(agendamentosData)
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
  }, [setErro])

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
        }),
      })
      setAgendamentos((prev) => [...prev, novo])
      setAgendamentoForm({ petId: '', servicoId: '', data: '', hora: '09:00' })
      setMensagem('Agendamento criado com sucesso.')
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao criar agendamento.')
    } finally {
      setSalvando(false)
    }
  }

  async function registrarAtendimento(event: FormEvent) {
    event.preventDefault()
    setErro('')
    setSalvando(true)
    try {
      await apiRequest('/atendimentos', {
        method: 'POST',
        body: JSON.stringify(atendimentoForm),
      })
      setAtendimentoForm({ petId: '', servicoId: '', observacao: '' })
      setMensagem('Atendimento registrado com sucesso.')
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao registrar atendimento.')
    } finally {
      setSalvando(false)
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
    return <p className="panel-empty">Carregando agenda…</p>
  }

  return (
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
            Observação
            <textarea
              className="panel-input panel-input--textarea"
              rows={3}
              value={atendimentoForm.observacao}
              onChange={(event) => setAtendimentoForm({ ...atendimentoForm, observacao: event.target.value })}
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

        {agendamentosFiltrados.length === 0 ? (
          <p className="panel-empty">Nenhum agendamento encontrado com os filtros atuais.</p>
        ) : (
          <ul className="panel-data-list">
            {agendamentosFiltrados.map((agendamento) => (
              <li key={agendamento.id} className="panel-data-row">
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
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
