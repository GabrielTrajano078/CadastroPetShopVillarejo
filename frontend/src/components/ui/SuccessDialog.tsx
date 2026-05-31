type SuccessDialogProps = {
  open: boolean
  message: string
  onClose: () => void
}

export function SuccessDialog({ open, message, onClose }: SuccessDialogProps) {
  if (!open) return null

  return (
    <div className="panel-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="panel-modal panel-modal--success"
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="panel-success-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="40" height="40">
            <path
              fill="currentColor"
              d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"
            />
          </svg>
        </div>
        <h2 className="panel-success-title" id="success-dialog-title">
          Operação concluída
        </h2>
        <p className="panel-success-lead">{message}</p>
        <button className="panel-submit panel-submit--success" type="button" onClick={onClose}>
          OK
        </button>
      </div>
    </div>
  )
}
