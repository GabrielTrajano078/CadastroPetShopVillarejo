import { useEffect, useRef, useState } from 'react'
import {
  buscarEnderecoPorCep,
  buscarSugestoesEndereco,
  maskCep,
  type EnderecoForm,
  type SugestaoEndereco,
} from '../../utils/cep'

type EnderecoFieldsProps = {
  value: EnderecoForm
  onChange: (value: EnderecoForm) => void
  onErro?: (mensagem: string) => void
  disabled?: boolean
}

export function EnderecoFields({ value, onChange, onErro, disabled }: EnderecoFieldsProps) {
  const [buscandoCep, setBuscandoCep] = useState(false)
  const [sugestoes, setSugestoes] = useState<SugestaoEndereco[]>([])
  const [buscandoRuas, setBuscandoRuas] = useState(false)
  const [listaAberta, setListaAberta] = useState(false)
  const debounceRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current)
    }
  }, [])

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

  function agendarBuscaRuas(termo: string) {
    if (debounceRef.current) window.clearTimeout(debounceRef.current)
    if (termo.trim().length < 4) {
      setSugestoes([])
      setListaAberta(false)
      return
    }
    debounceRef.current = window.setTimeout(async () => {
      setBuscandoRuas(true)
      try {
        const lista = await buscarSugestoesEndereco(termo)
        setSugestoes(lista)
        setListaAberta(lista.length > 0)
      } catch {
        setSugestoes([])
        setListaAberta(false)
      } finally {
        setBuscandoRuas(false)
      }
    }, 450)
  }

  function aplicarSugestao(item: SugestaoEndereco) {
    onChange({
      ...value,
      logradouro: item.logradouro,
      bairro: item.bairro || value.bairro,
      cidade: item.cidade || value.cidade,
      uf: item.uf || value.uf,
      cep: item.cep || value.cep,
    })
    setListaAberta(false)
    setSugestoes([])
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

      <label className="panel-field-label endereco-autocomplete-wrap">
        Logradouro / rua
        <input
          className="panel-input"
          value={value.logradouro}
          placeholder="Digite o nome da rua"
          disabled={disabled}
          autoComplete="off"
          onChange={(e) => {
            const logradouro = e.target.value
            onChange({ ...value, logradouro })
            agendarBuscaRuas(logradouro)
          }}
          onFocus={() => {
            if (sugestoes.length > 0) setListaAberta(true)
          }}
          onBlur={() => {
            window.setTimeout(() => setListaAberta(false), 200)
          }}
        />
        {buscandoRuas && <span className="panel-hint">Buscando ruas…</span>}
        {listaAberta && sugestoes.length > 0 && (
          <ul className="endereco-sugestoes" role="listbox">
            {sugestoes.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="option"
                  className="endereco-sugestao-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => aplicarSugestao(item)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        )}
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
