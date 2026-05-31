import { IconeLupa } from './IconeLupa'

type CampoBuscaProps = {
  valor: string
  onChange: (valor: string) => void
  placeholder: string
  label: string
}

export function CampoBusca({ valor, onChange, placeholder, label }: CampoBuscaProps) {
  return (
    <div className="panel-search">
      <span className="panel-search-icon" aria-hidden="true">
        <IconeLupa />
      </span>
      <input
        type="search"
        className="panel-search-input"
        placeholder={placeholder}
        value={valor}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
      />
    </div>
  )
}
