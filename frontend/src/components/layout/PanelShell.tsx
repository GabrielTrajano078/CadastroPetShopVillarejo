import { Menu } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { roleLabel, useAuth } from '../../context/AuthContext'
import { ApiHealthProvider } from '../../context/ApiHealthContext'
import { FlashProvider, useFlash } from '../../context/FlashContext'
import { NavigationProvider, useNavigation } from '../../context/NavigationContext'
import { RefreshProvider, useRefresh } from '../../context/RefreshContext'
import { ThemeProvider, useTheme } from '../../context/ThemeContext'
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts'
import { GlobalSearch } from '../ui/GlobalSearch'
import { ApiOfflineBanner } from '../ui/ApiOfflineBanner'
import { ClienteWizardModal } from '../cliente/ClienteWizardModal'
import { PetFichaModal } from '../pet/PetFichaModal'
import { AgendaPage } from '../../pages/AgendaPage'
import { ClientesPage } from '../../pages/ClientesPage'
import { DashboardPage } from '../../pages/DashboardPage'
import { HistoricoPage } from '../../pages/HistoricoPage'
import { PacotesPage } from '../../pages/PacotesPage'
import { PetsPage } from '../../pages/PetsPage'
import { ServicosPage } from '../../pages/ServicosPage'
import { Breadcrumbs } from './Breadcrumbs'
import { PerfilModal } from './PerfilModal'
import { Sidebar } from './Sidebar'

const SIDEBAR_MINIMIZED_KEY = 'petshop_sidebar_minimized'

function PanelContent() {
  const { username, role, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { mensagem, erro, setMensagem } = useFlash()
  const { aba, filters, compactList, navigate, setCompactList } = useNavigation()
  const { refreshAll } = useRefresh()
  const [perfilAberto, setPerfilAberto] = useState(false)
  const [wizardAberto, setWizardAberto] = useState(false)
  const [petFichaId, setPetFichaId] = useState<string | null>(filters.petFichaId ?? null)
  const [sidebarMinimizada, setSidebarMinimizada] = useState(
    () => localStorage.getItem(SIDEBAR_MINIMIZED_KEY) === 'true',
  )
  const [mobileMenuAberto, setMobileMenuAberto] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    localStorage.setItem(SIDEBAR_MINIMIZED_KEY, String(sidebarMinimizada))
  }, [sidebarMinimizada])

  useKeyboardShortcuts([
    { key: '/', action: () => searchRef.current?.focus() },
    { key: 'Escape', action: () => {
      setPetFichaId(null)
      setMobileMenuAberto(false)
    }},
    { key: '[', action: () => setSidebarMinimizada((v) => !v) },
  ])

  function handleNavigate(abaDestino: Parameters<typeof navigate>[0], novosFiltros?: Parameters<typeof navigate>[1]) {
    navigate(abaDestino, novosFiltros)
    if (novosFiltros?.petFichaId) setPetFichaId(novosFiltros.petFichaId)
  }

  return (
    <div
      className={
        sidebarMinimizada
          ? 'panel-shell panel-shell--sidebar panel-shell--sidebar-minimized'
          : 'panel-shell panel-shell--sidebar'
      }
    >
      {mobileMenuAberto && (
        <button
          type="button"
          className="sidebar-mobile-backdrop"
          aria-label="Fechar menu"
          onClick={() => setMobileMenuAberto(false)}
        />
      )}

      <div className="panel-sidebar-wrap">
        <Sidebar
          abaAtual={aba}
          minimizada={sidebarMinimizada}
          mobileAberta={mobileMenuAberto}
          onNavigate={(a) => handleNavigate(a)}
          compactList={compactList}
          onToggleCompact={() => setCompactList(!compactList)}
          onFecharMobile={() => setMobileMenuAberto(false)}
        />
        <button
          type="button"
          className="sidebar-collapse-toggle"
          onClick={() => setSidebarMinimizada((v) => !v)}
          aria-label={sidebarMinimizada ? 'Expandir menu lateral' : 'Minimizar menu lateral'}
          aria-expanded={!sidebarMinimizada}
          title={sidebarMinimizada ? 'Expandir menu ([)' : 'Minimizar menu ([)'}
        >
          <span className="sidebar-collapse-toggle-icon" aria-hidden>
            {sidebarMinimizada ? '›' : '‹'}
          </span>
        </button>
      </div>

      <div className="panel-content-area">
        <ApiOfflineBanner />

        <header className="panel-header panel-header--compact">
          <div className="panel-header-text">
            <button
              type="button"
              className="sidebar-mobile-toggle"
              aria-label="Abrir menu"
              aria-expanded={mobileMenuAberto}
              onClick={() => setMobileMenuAberto(true)}
            >
              <Menu size={20} aria-hidden />
            </button>
            <Breadcrumbs aba={aba} />
            <p className="panel-subtitle">
              {username && role ? (
                <>
                  Olá,{' '}
                  <button type="button" className="link-button" onClick={() => setPerfilAberto(true)}>
                    <strong>{username}</strong>
                  </button>{' '}
                  · {roleLabel(role)}
                </>
              ) : (
                'Gestão do pet shop'
              )}
            </p>
          </div>
          <div className="panel-header-actions">
            <GlobalSearch onNavigate={handleNavigate} inputRef={searchRef} />
            <button type="button" className="panel-cancel-btn" onClick={() => setWizardAberto(true)}>
              + Cadastro rápido
            </button>
            <button
              type="button"
              className="panel-theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}
            >
              {theme === 'light' ? 'Escuro' : 'Claro'}
            </button>
            <button type="button" className="panel-signout" onClick={logout}>
              Sair
            </button>
          </div>
        </header>

        <div className="panel-flash-region" aria-live="polite">
          {mensagem && <div className="panel-flash panel-flash--success">{mensagem}</div>}
          {erro && <div className="panel-flash panel-flash--error">{erro}</div>}
        </div>

        <div className={compactList ? 'panel-page panel-page--compact' : 'panel-page'}>
          {aba === 'dashboard' && <DashboardPage />}
          {aba === 'clientes' && <ClientesPage />}
          {aba === 'pets' && <PetsPage onAbrirFicha={setPetFichaId} />}
          {aba === 'servicos' && <ServicosPage />}
          {aba === 'pacotes' && <PacotesPage />}
          {aba === 'agendamentos' && (
            <AgendaPage filtroDataInicial={filters.agendaData} onAbrirFichaPet={setPetFichaId} />
          )}
          {aba === 'historico' && <HistoricoPage />}
        </div>
      </div>

      <PerfilModal open={perfilAberto} onClose={() => setPerfilAberto(false)} />
      <ClienteWizardModal
        open={wizardAberto}
        onClose={() => setWizardAberto(false)}
        onSuccess={() => {
          setWizardAberto(false)
          refreshAll()
          setMensagem('Cliente e pet cadastrados com sucesso.')
        }}
      />
      <PetFichaModal petId={petFichaId} onClose={() => setPetFichaId(null)} />
    </div>
  )
}

export function PanelShell() {
  return (
    <ThemeProvider>
      <ApiHealthProvider>
        <FlashProvider>
          <RefreshProvider>
            <NavigationProvider>
              <PanelContent />
            </NavigationProvider>
          </RefreshProvider>
        </FlashProvider>
      </ApiHealthProvider>
    </ThemeProvider>
  )
}
