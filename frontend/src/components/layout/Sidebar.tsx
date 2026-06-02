import {
  Calendar,
  ClipboardList,
  LayoutDashboard,
  Package,
  PawPrint,
  Scissors,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { ABA_LABELS, type Aba } from '../../types/models'

const ABAS: Aba[] = [
  'dashboard',
  'clientes',
  'pets',
  'servicos',
  'pacotes',
  'agendamentos',
  'historico',
]

const ABA_ICONS: Record<Aba, LucideIcon> = {
  dashboard: LayoutDashboard,
  clientes: Users,
  pets: PawPrint,
  servicos: Scissors,
  pacotes: Package,
  agendamentos: Calendar,
  historico: ClipboardList,
}

type SidebarProps = {
  abaAtual: Aba
  minimizada: boolean
  mobileAberta: boolean
  onNavigate: (aba: Aba) => void
  compactList: boolean
  onToggleCompact: () => void
  onFecharMobile?: () => void
}

export function Sidebar({
  abaAtual,
  minimizada,
  mobileAberta,
  onNavigate,
  compactList,
  onToggleCompact,
  onFecharMobile,
}: SidebarProps) {
  function handleNavigate(aba: Aba) {
    onNavigate(aba)
    onFecharMobile?.()
  }

  return (
    <aside
      className={
        minimizada
          ? 'panel-sidebar panel-sidebar--minimized'
          : mobileAberta
            ? 'panel-sidebar panel-sidebar--mobile-open'
            : 'panel-sidebar'
      }
      aria-label="Menu principal"
    >
      <div className="panel-sidebar-brand">
        <img
          className="panel-logo"
          src="/logo-villarejo.png"
          alt=""
          width={minimizada ? 40 : 48}
          height={minimizada ? 40 : 48}
        />
        {!minimizada && <span className="panel-sidebar-title">Villarejo</span>}
      </div>
      <nav className="panel-sidebar-nav">
        {ABAS.map((aba) => {
          const Icon = ABA_ICONS[aba]
          return (
            <button
              key={aba}
              type="button"
              className={aba === abaAtual ? 'sidebar-link sidebar-link--active' : 'sidebar-link'}
              aria-current={aba === abaAtual ? 'page' : undefined}
              title={minimizada ? ABA_LABELS[aba] : undefined}
              onClick={() => handleNavigate(aba)}
            >
              <Icon className="sidebar-link-icon" aria-hidden size={minimizada ? 22 : 18} />
              {!minimizada && <span className="sidebar-link-label">{ABA_LABELS[aba]}</span>}
            </button>
          )
        })}
      </nav>
      {!minimizada && (
        <div className="panel-sidebar-footer">
          <button type="button" className="sidebar-link sidebar-link--muted" onClick={onToggleCompact}>
            {compactList ? 'Lista normal' : 'Lista compacta'}
          </button>
        </div>
      )}
    </aside>
  )
}
