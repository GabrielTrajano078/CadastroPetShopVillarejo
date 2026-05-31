import { useState } from 'react'
import { roleLabel, useAuth } from '../../context/AuthContext'
import { FlashProvider, useFlash } from '../../context/FlashContext'
import { ABA_LABELS, type Aba } from '../../types/models'
import { AgendaPage } from '../../pages/AgendaPage'
import { ClientesPage } from '../../pages/ClientesPage'
import { DashboardPage } from '../../pages/DashboardPage'
import { HistoricoPage } from '../../pages/HistoricoPage'
import { PetsPage } from '../../pages/PetsPage'
import { ServicosPage } from '../../pages/ServicosPage'

const ABAS: Aba[] = ['dashboard', 'clientes', 'pets', 'servicos', 'agendamentos', 'historico']

function PanelContent() {
  const { username, role, logout } = useAuth()
  const { mensagem, erro } = useFlash()
  const [abaAtual, setAbaAtual] = useState<Aba>('dashboard')

  return (
    <div className="panel-shell">
      <main className="container panel-main">
        <header className="panel-header">
          <div className="panel-header-brand">
            <img className="panel-logo" src="/logo-villarejo.png" alt="" width={56} height={56} />
            <div className="panel-header-text">
              <h1 className="panel-title">Painel Pet Shop</h1>
              <p className="panel-subtitle">
                {username && role ? (
                  <>
                    Olá, <strong>{username}</strong> · {roleLabel(role)}
                  </>
                ) : (
                  'Clientes, pets, serviços e agenda em um só lugar.'
                )}
              </p>
            </div>
          </div>
          <button type="button" className="panel-signout" onClick={logout}>
            Sair
          </button>
        </header>

        <nav className="panel-tabs" role="tablist" aria-label="Seções do painel">
          {ABAS.map((aba) => (
            <button
              key={aba}
              type="button"
              role="tab"
              aria-selected={aba === abaAtual}
              className={aba === abaAtual ? 'panel-tab panel-tab--active' : 'panel-tab'}
              onClick={() => setAbaAtual(aba)}
            >
              {ABA_LABELS[aba]}
            </button>
          ))}
        </nav>

        {mensagem && <div className="panel-flash panel-flash--success">{mensagem}</div>}
        {erro && <div className="panel-flash panel-flash--error">{erro}</div>}

        {abaAtual === 'dashboard' && <DashboardPage />}
        {abaAtual === 'clientes' && <ClientesPage />}
        {abaAtual === 'pets' && <PetsPage />}
        {abaAtual === 'servicos' && <ServicosPage />}
        {abaAtual === 'agendamentos' && <AgendaPage />}
        {abaAtual === 'historico' && <HistoricoPage />}
      </main>
    </div>
  )
}

export function PanelShell() {
  return (
    <FlashProvider>
      <PanelContent />
    </FlashProvider>
  )
}
