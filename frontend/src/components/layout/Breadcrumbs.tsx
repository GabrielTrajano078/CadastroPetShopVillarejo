import { ABA_LABELS, type Aba } from '../../types/models'

type BreadcrumbsProps = {
  aba: Aba
  extra?: string
}

export function Breadcrumbs({ aba, extra }: BreadcrumbsProps) {
  return (
    <nav className="breadcrumbs" aria-label="Navegação">
      <span className="breadcrumbs-root">Painel</span>
      <span className="breadcrumbs-sep">/</span>
      <span className="breadcrumbs-current">{ABA_LABELS[aba]}</span>
      {extra && (
        <>
          <span className="breadcrumbs-sep">/</span>
          <span className="breadcrumbs-extra">{extra}</span>
        </>
      )}
    </nav>
  )
}
