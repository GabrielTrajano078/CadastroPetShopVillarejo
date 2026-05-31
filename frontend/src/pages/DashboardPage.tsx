import { useEffect, useMemo, useState } from 'react'
import { fetchAllPages } from '../api/client'
import { useFlash } from '../context/FlashContext'
import type { Agendamento, Cliente, Pet } from '../types/models'
import { formatDateTime, isSameDay, parseAgendamentoDate } from '../utils/dates'

export function DashboardPage() {
  const { setErro } = useFlash()
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([])
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      setCarregando(true)
      try {
        const [clientesData, petsData, agendamentosData] = await Promise.all([
          fetchAllPages<Cliente>('/clientes'),
          fetchAllPages<Pet>('/pets'),
          fetchAllPages<Agendamento>('/agendamentos'),
        ])
        if (ativo) {
          setClientes(clientesData)
          setPets(petsData)
          setAgendamentos(agendamentosData)
        }
      } catch (requestError) {
        if (ativo) {
          setErro(requestError instanceof Error ? requestError.message : 'Falha ao carregar dashboard.')
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    void carregar()
    return () => {
      ativo = false
    }
  }, [setErro])

  const hoje = useMemo(() => new Date(), [])

  const agendamentosHoje = useMemo(
    () =>
      agendamentos.filter((a) => {
        const data = parseAgendamentoDate(a.dataHora)
        return isSameDay(data, hoje) && a.status !== 'CANCELADO'
      }),
    [agendamentos, hoje],
  )

  const proximosAgendamentos = useMemo(() => {
    const agora = Date.now()
    return agendamentos
      .filter((a) => {
        const ts = parseAgendamentoDate(a.dataHora).getTime()
        return ts >= agora && a.status !== 'CANCELADO'
      })
      .sort((a, b) => parseAgendamentoDate(a.dataHora).getTime() - parseAgendamentoDate(b.dataHora).getTime())
      .slice(0, 5)
  }, [agendamentos])

  function nomePet(petId: string): string {
    return pets.find((p) => p.id === petId)?.nome ?? petId
  }

  if (carregando) {
    return <p className="panel-empty">Carregando resumo…</p>
  }

  return (
    <section className="dashboard-grid">
      <div className="dashboard-card">
        <span className="dashboard-card-label">Clientes</span>
        <span className="dashboard-card-value">{clientes.length}</span>
      </div>
      <div className="dashboard-card dashboard-card--sky">
        <span className="dashboard-card-label">Pets</span>
        <span className="dashboard-card-value">{pets.length}</span>
      </div>
      <div className="dashboard-card dashboard-card--accent">
        <span className="dashboard-card-label">Agendamentos hoje</span>
        <span className="dashboard-card-value">{agendamentosHoje.length}</span>
      </div>

      <div className="card panel-card full-width dashboard-proximos">
        <div className="panel-card-toolbar">
          <h2 className="panel-card-title panel-card-title--plain">Próximos agendamentos</h2>
          <span className="panel-badge">{proximosAgendamentos.length}</span>
        </div>
        {proximosAgendamentos.length === 0 ? (
          <p className="panel-empty">Nenhum agendamento futuro no momento.</p>
        ) : (
          <ul className="panel-data-list">
            {proximosAgendamentos.map((agendamento) => (
              <li key={agendamento.id} className="panel-data-row">
                <div className="panel-data-row-main">
                  <span className="panel-data-name">{nomePet(agendamento.petId)}</span>
                  <span className="panel-data-chip">{agendamento.status.replace('_', ' ')}</span>
                </div>
                <div className="panel-data-meta">{formatDateTime(agendamento.dataHora)}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
