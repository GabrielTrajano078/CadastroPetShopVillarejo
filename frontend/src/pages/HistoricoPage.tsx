import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { fetchAllPages } from '../api/client'
import { LoadingButton } from '../components/ui/LoadingButton'
import { useFlash } from '../context/FlashContext'
import type { Atendimento, Pet, Servico } from '../types/models'
import { formatDateTime, isSameDay, parseAgendamentoDate } from '../utils/dates'

export function HistoricoPage() {
  const { setMensagem, setErro } = useFlash()
  const [pets, setPets] = useState<Pet[]>([])
  const [servicos, setServicos] = useState<Servico[]>([])
  const [historico, setHistorico] = useState<Atendimento[]>([])
  const [petHistoricoId, setPetHistoricoId] = useState('')
  const [filtroData, setFiltroData] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [buscando, setBuscando] = useState(false)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        const [petsData, servicosData] = await Promise.all([
          fetchAllPages<Pet>('/pets'),
          fetchAllPages<Servico>('/servicos'),
        ])
        if (ativo) {
          setPets(petsData)
          setServicos(servicosData)
        }
      } catch (requestError) {
        if (ativo) setErro(requestError instanceof Error ? requestError.message : 'Erro ao carregar dados.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    void carregar()
    return () => {
      ativo = false
    }
  }, [setErro])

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
    setBuscando(true)
    try {
      const data = await fetchAllPages<Atendimento>(`/pets/${encodeURIComponent(petHistoricoId)}/historico`)
      setHistorico(data)
      setMensagem('Histórico carregado.')
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao buscar histórico.')
    } finally {
      setBuscando(false)
    }
  }

  if (carregando) {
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
            onChange={(event) => setPetHistoricoId(event.target.value)}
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
        <LoadingButton loading={buscando} loadingLabel="Buscando…">
          Buscar histórico
        </LoadingButton>
      </form>

      <div className="card panel-card">
        <div className="panel-card-toolbar">
          <h2 className="panel-card-title panel-card-title--plain">Atendimentos</h2>
          <span className="panel-badge">{historicoFiltrado.length}</span>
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

        {historico.length === 0 ? (
          <p className="panel-empty">Escolha um pet e busque para ver o histórico aqui.</p>
        ) : historicoFiltrado.length === 0 ? (
          <p className="panel-empty">Nenhum atendimento nesta data.</p>
        ) : (
          <ul className="panel-data-list">
            {historicoFiltrado.map((item) => (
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
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
