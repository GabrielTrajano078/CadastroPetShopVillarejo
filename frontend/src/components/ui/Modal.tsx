import type { ReactNode } from 'react'

type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  lead?: string
  children: ReactNode
  titleId?: string
}

export function Modal({ open, onClose, title, lead, children, titleId = 'modal-title' }: ModalProps) {
  if (!open) return null

  return (
    <div className="panel-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="panel-modal"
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
        {children}
      </div>
    </div>
  )
}
