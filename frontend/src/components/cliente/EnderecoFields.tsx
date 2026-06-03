import { useState } from 'react'
import { buscarEnderecoPorCep, maskCep, type EnderecoForm } from '../../utils/cep'

type EnderecoFieldsProps = {
  value: EnderecoForm
  onChange: (value: EnderecoForm) => void
  onErro?: (mensagem: string) => void
  disabled?: boolean
}

export function EnderecoFields({ value, onChange, onErro, disabled }: EnderecoFieldsProps) {
  const [buscandoCep, setBuscandoCep] = useState(false)

  async function aplicarCep(cep: string) {
    const digits = cep.replace(/\D/g, '')
    if (digits.length !== 8) return
    setBuscandoCep(true)
    onErro?.('')
    try {
      const dados = await buscarEnderecoPorCep(digits)
      onChange({ ...value, ...dados })
    } catch (err) {
      onErro?.(err instanceof Error ? err.message : 'Erro ao buscar CEP.')
    } finally {
      setBuscandoCep(false)
    }
  }

  return (
    <div className="endereco-fields form-grid">
      <label className="panel-field-label">
        CEP
        <input
          className="panel-input"
          value={value.cep}
          placeholder="00000-000"
          disabled={disabled || buscandoCep}
          onChange={(e) => {
            const cep = maskCep(e.target.value)
            onChange({ ...value, cep })
            if (cep.replace(/\D/g, '').length === 8) void aplicarCep(cep)
          }}
          onBlur={() => {
            if (value.cep.replace(/\D/g, '').length === 8) void aplicarCep(value.cep)
          }}
        />
        {buscandoCep && <span className="panel-hint">Buscando CEP…</span>}
      </label>

      <label className="panel-field-label">
        Logradouro / rua
        <input
          className="panel-input"
          value={value.logradouro}
          placeholder="Ex.: Rua das Flores"
          disabled={disabled}
          onChange={(e) => onChange({ ...value, logradouro: e.target.value })}
        />
      </label>

      <div className="endereco-fields-row">
        <label className="panel-field-label">
          Número
          <input
            className="panel-input"
            value={value.numero}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, numero: e.target.value })}
          />
        </label>
        <label className="panel-field-label">
          Complemento <span className="panel-optional">(opcional)</span>
          <input
            className="panel-input"
            value={value.complemento}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, complemento: e.target.value })}
          />
        </label>
      </div>

      <div className="endereco-fields-row">
        <label className="panel-field-label">
          Bairro
          <input
            className="panel-input"
            value={value.bairro}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, bairro: e.target.value })}
          />
        </label>
        <label className="panel-field-label">
          Cidade
          <input
            className="panel-input"
            value={value.cidade}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, cidade: e.target.value })}
          />
        </label>
        <label className="panel-field-label">
          UF
          <input
            className="panel-input"
            value={value.uf}
            maxLength={2}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, uf: e.target.value.toUpperCase() })}
          />
        </label>
      </div>
    </div>
  )
}
