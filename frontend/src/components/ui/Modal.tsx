import type { ReactNode } from 'react'

type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  lead?: string
  children: ReactNode
  titleId?: string
  /** Formulários longos (ex.: endereço) — modal mais largo com rolagem no corpo */
  formLayout?: boolean
}

export function Modal({
  open,
  onClose,
  title,
  lead,
  children,
  titleId = 'modal-title',
  formLayout = false,
}: ModalProps) {
  if (!open) return null

  const modalClass = formLayout ? 'panel-modal panel-modal--form' : 'panel-modal'

  return (
    <div className="panel-modal-overlay" onClick={onClose} role="presentation">
      <div
        className={modalClass}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="panel-modal-header">
          <div>
            <h2 className="panel-modal-title" id={titleId}>
              {title}
            </h2>
            {lead && <p className="panel-modal-lead">{lead}</p>}
          </div>
          <button type="button" className="panel-modal-close" aria-label="Fechar" onClick={onClose}>
            ×
          </button>
        </div>
        {formLayout ? <div className="panel-modal-body">{children}</div> : children}
      </div>
    </div>
  )
}
