import { useEffect, useState } from 'react'
import { apiRequest, type PageResponse } from '../api/client'
import { Skeleton } from '../components/ui/Skeleton'
import { useFlash } from '../context/FlashContext'
import { useNavigation } from '../context/NavigationContext'
import { useRefresh } from '../context/RefreshContext'
import type { Agendamento, Pet } from '../types/models'
import { dateKey, formatDateTime, parseAgendamentoDate } from '../utils/dates'
import { downloadApiFile } from '../utils/export'

type DashboardRelatorio = {
  totalClientes: number
  totalPets: number
  agendamentosHoje: number
  agendamentosPendentes: number
  faturamentoEstimadoMes: number
  servicosMaisUsados: { servicoId: string; nome: string; quantidade: number }[]
}

export function DashboardPage() {
  const { setErro, setMensagem } = useFlash()
  const { navigate } = useNavigation()
  const { version } = useRefresh()
  const [relatorio, setRelatorio] = useState<DashboardRelatorio | null>(null)
  const [proximos, setProximos] = useState<Agendamento[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      setCarregando(true)
      try {
        const [relatorioData, agendamentosPage, petsPage] = await Promise.all([
          apiRequest<DashboardRelatorio>('/relatorios/dashboard'),
          apiRequest<PageResponse<Agendamento>>('/agendamentos?size=200&page=0&sort=dataHora,asc'),
          apiRequest<PageResponse<Pet>>('/pets?size=500&page=0'),
        ])
        if (!ativo) return
        setRelatorio(relatorioData)
        setPets(petsPage.content)
        const agora = Date.now()
        setProximos(
          agendamentosPage.content
            .filter((a) => {
              const ts = parseAgendamentoDate(a.dataHora).getTime()
              return ts >= agora && a.status !== 'CANCELADO'
            })
            .slice(0, 5),
        )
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
  }, [setErro, version])

  function nomePet(petId: string): string {
    return pets.find((p) => p.id === petId)?.nome ?? petId
  }

  async function exportarCsv() {
    try {
      await downloadApiFile('/relatorios/export.csv', 'relatorio-petshop.csv')
      setMensagem('Relatório CSV exportado.')
    } catch {
      setErro('Não foi possível exportar o relatório CSV.')
    }
  }

  async function exportarPdf() {
    try {
      await downloadApiFile('/relatorios/export.pdf', 'relatorio-petshop.pdf')
      setMensagem('Relatório PDF exportado.')
    } catch {
      setErro('Não foi possível exportar o relatório PDF.')
    }
  }

  if (carregando) {
    return <Skeleton lines={4} className="dashboard-skeleton" />
  }

  if (!relatorio) {
    return <p className="panel-empty">Não foi possível carregar o resumo.</p>
  }

  const faturamento = Number(relatorio.faturamentoEstimadoMes ?? 0)
  const hoje = dateKey(new Date())

  return (
    <section className="dashboard-grid">
      <div className="dashboard-toolbar full-width">
        <button type="button" className="panel-cancel-btn" onClick={() => void exportarCsv()}>
          Exportar CSV
        </button>
        <button type="button" className="panel-cancel-btn" onClick={() => void exportarPdf()}>
          Exportar PDF
        </button>
      </div>

      <button
        type="button"
        className="dashboard-card dashboard-card--clickable"
        onClick={() => navigate('clientes')}
      >
        <span className="dashboard-card-label">Clientes</span>
        <span className="dashboard-card-value">{relatorio.totalClientes}</span>
      </button>
      <button
        type="button"
        className="dashboard-card dashboard-card--sky dashboard-card--clickable"
        onClick={() => navigate('pets')}
      >
        <span className="dashboard-card-label">Pets</span>
        <span className="dashboard-card-value">{relatorio.totalPets}</span>
      </button>
      <button
        type="button"
        className="dashboard-card dashboard-card--accent dashboard-card--clickable"
        onClick={() => navigate('agendamentos', { agendaData: hoje })}
      >
        <span className="dashboard-card-label">Agendamentos hoje</span>
        <span className="dashboard-card-value">{relatorio.agendamentosHoje}</span>
      </button>
      <button
        type="button"
        className="dashboard-card dashboard-card--clickable"
        onClick={() => navigate('agendamentos')}
      >
        <span className="dashboard-card-label">Pendentes</span>
        <span className="dashboard-card-value">{relatorio.agendamentosPendentes}</span>
      </button>
      <div className="dashboard-card dashboard-card--sky full-width-mobile">
        <span className="dashboard-card-label">Faturamento estimado (mês)</span>
        <span className="dashboard-card-value dashboard-card-value--money">
          {faturamento.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </span>
      </div>

      {relatorio.servicosMaisUsados.length > 0 && (
        <div className="card panel-card full-width">
          <h2 className="panel-card-title panel-card-title--plain">Serviços mais usados no mês</h2>
          <ul className="panel-data-list">
            {relatorio.servicosMaisUsados.map((item) => (
              <li key={item.servicoId} className="panel-data-row">
                <span className="panel-data-name">{item.nome}</span>
                <span className="panel-data-chip">{item.quantidade} atendimentos</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card panel-card full-width dashboard-proximos">
        <div className="panel-card-toolbar">
          <h2 className="panel-card-title panel-card-title--plain">Próximos agendamentos</h2>
          <span className="panel-badge">{proximos.length}</span>
        </div>
        {proximos.length === 0 ? (
          <p className="panel-empty">Nenhum agendamento futuro.</p>
        ) : (
          <ul className="panel-data-list">
            {proximos.map((agendamento) => (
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
