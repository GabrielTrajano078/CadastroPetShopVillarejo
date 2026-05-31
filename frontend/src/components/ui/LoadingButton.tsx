import type { ReactNode } from 'react'

type LoadingButtonProps = {
  loading: boolean
  loadingLabel: string
  children: ReactNode
  className?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  onClick?: () => void
}

export function LoadingButton({
  loading,
  loadingLabel,
  children,
  className = 'panel-submit',
  type = 'submit',
  disabled,
  onClick,
}: LoadingButtonProps) {
  return (
    <button
      className={className}
      type={type}
      disabled={loading || disabled}
      onClick={onClick}
    >
      {loading ? loadingLabel : children}
    </button>
  )
}
