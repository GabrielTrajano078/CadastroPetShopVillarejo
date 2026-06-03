import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { LoadingButton } from '../components/ui/LoadingButton'
import { PaginatedList } from '../components/ui/PaginatedList'
import { useFlash } from '../context/FlashContext'
import { usePagedResource } from '../hooks/usePagedResource'
import type { Atendimento, Pet, Servico } from '../types/models'
import { formatDateTime, isSameDay, parseAgendamentoDate } from '../utils/dates'

export function HistoricoPage() {
  const { setMensagem, setErro } = useFlash()
  const { items: pets, carregando: carregandoPets, erro: erroPets } = usePagedResource<Pet>(
    '/pets',
    200,
    [],
  )
  const { items: servicos, erro: erroServicos } = usePagedResource<Servico>('/servicos', 200, [])
  const [petHistoricoId, setPetHistoricoId] = useState('')
  const [filtroData, setFiltroData] = useState('')
  const [buscarAtivo, setBuscarAtivo] = useState(false)

  const historicoPath = buscarAtivo && petHistoricoId ? '/atendimentos/historico' : ''
  const historicoParams: Record<string, string> =
    buscarAtivo && petHistoricoId ? { petId: petHistoricoId } : {}

  const {
    items: historico,
    page,
    setPage,
    totalPages,
    totalElements,
    carregando: carregandoHistorico,
    erro: erroHistorico,
    recarregar,
  } = usePagedResource<Atendimento>(historicoPath, 10, [petHistoricoId, buscarAtivo], '', historicoParams)

  useEffect(() => {
    if (erroPets) setErro(erroPets)
  }, [erroPets, setErro])

  useEffect(() => {
    if (erroServicos) setErro(erroServicos)
  }, [erroServicos, setErro])

  useEffect(() => {
    if (erroHistorico) setErro(erroHistorico)
  }, [erroHistorico, setErro])

  function nomePet(petId: string): string {
    return pets.find((p) => p.id === petId)?.nome ?? petId
  }

  function nomeServico(servicoId: string): string {
    return servicos.find((s) => s.id === servicoId)?.nome ?? servicoId
  }

  const historicoFiltrado = useMemo(() => {
    if (!filtroData) return historico
    const [y, m, d] = filtroData.split('-').map(Number)
    const dataFiltro = new Date(y, m - 1, d)
    return historico.filter((item) => isSameDay(parseAgendamentoDate(item.realizadoEm), dataFiltro))
  }, [historico, filtroData])

  async function buscarHistorico(event: FormEvent) {
    event.preventDefault()
    setErro('')
    setBuscarAtivo(true)
    setPage(0)
    try {
      await recarregar()
      setMensagem('Histórico carregado.')
    } catch {
      // erro já tratado pelo hook / flash
    }
  }

  if (carregandoPets && pets.length === 0) {
    return <p className="panel-empty">Carregando…</p>
  }

  return (
    <section className="content-grid">
      <form className="card panel-card panel-card--form form-grid" onSubmit={buscarHistorico}>
        <h2 className="panel-card-title">Histórico por pet</h2>
        <p className="panel-card-lead">Veja todos os atendimentos já registrados para o animal.</p>
        <label className="panel-field-label">
          Pet
          <select
            className="panel-input"
            value={petHistoricoId}
            onChange={(event) => {
              setPetHistoricoId(event.target.value)
              setBuscarAtivo(false)
            }}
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
        <LoadingButton loading={carregandoHistorico} loadingLabel="Buscando…">
          Buscar histórico
        </LoadingButton>
      </form>

      <div className="card panel-card">
        <div className="panel-card-toolbar">
          <h2 className="panel-card-title panel-card-title--plain">Atendimentos</h2>
          <span className="panel-badge">{buscarAtivo ? totalElements : 0}</span>
        </div>

        {historico.length > 0 && (
          <label className="panel-field-label historico-date-filter">
            Filtrar por data <span className="panel-optional">(opcional)</span>
            <input
              className="panel-input"
              type="date"
              value={filtroData}
              onChange={(event) => setFiltroData(event.target.value)}
            />
          </label>
        )}

        {!buscarAtivo ? (
          <p className="panel-empty">Escolha um pet e busque para ver o histórico aqui.</p>
        ) : historicoFiltrado.length === 0 ? (
          <p className="panel-empty">
            {carregandoHistorico ? 'Carregando…' : 'Nenhum atendimento encontrado.'}
          </p>
        ) : (
          <PaginatedList
            items={historicoFiltrado}
            page={page}
            onPageChange={setPage}
            totalPages={totalPages}
            totalElements={totalElements}
            serverSide={!filtroData}
            renderItem={(item) => (
              <li key={item.id} className="panel-data-row">
                <div className="panel-data-row-main">
                  <span className="panel-data-name">{nomePet(item.petId)}</span>
                  <span className="panel-data-chip panel-data-chip--sky">{nomeServico(item.servicoId)}</span>
                </div>
                <div className="panel-data-meta panel-data-meta--split">
                  <span>{formatDateTime(item.realizadoEm)}</span>
                  <span>{item.observacao || 'Sem observação'}</span>
                </div>
              </li>
            )}
          />
        )}
      </div>
    </section>
  )
}
