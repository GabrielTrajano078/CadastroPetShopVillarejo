import { STATUS_AGENDAMENTO, type StatusAgendamentoValor } from '../../types/models'

export function classeStatusAgendamento(status: string): string {
  switch (status) {
    case 'EM_ANDAMENTO':
      return 'panel-status-select--andamento'
    case 'CONCLUIDO':
      return 'panel-status-select--concluido'
    case 'CANCELADO':
      return 'panel-status-select--cancelado'
    default:
      return 'panel-status-select--agendado'
  }
}

type StatusSelectProps = {
  value: StatusAgendamentoValor
  onChange: (status: StatusAgendamentoValor) => void
  ariaLabel: string
}

export function StatusSelect({ value, onChange, ariaLabel }: StatusSelectProps) {
  return (
    <select
      className={`panel-status-select ${classeStatusAgendamento(value)}`}
      value={value}
      onChange={(event) => onChange(event.target.value as StatusAgendamentoValor)}
      aria-label={ariaLabel}
    >
      {STATUS_AGENDAMENTO.map((opcao) => (
        <option key={opcao.value} value={opcao.value}>
          {opcao.label}
        </option>
      ))}
    </select>
  )
}
