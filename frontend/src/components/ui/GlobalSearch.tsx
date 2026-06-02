import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { apiRequest } from '../../api/client'
import type { NavFilters } from '../../context/NavigationContext'
import type { Aba, Cliente, Pet, Servico } from '../../types/models'

type BuscaGlobalResponse = {
  clientes: Cliente[]
  pets: Pet[]
  servicos: Servico[]
}

type GlobalSearchProps = {
  onNavigate: (aba: Aba, filters?: NavFilters) => void
  inputRef?: RefObject<HTMLInputElement | null>
}

export function GlobalSearch({ onNavigate, inputRef }: GlobalSearchProps) {
  const [termo, setTermo] = useState('')
  const [resultados, setResultados] = useState<BuscaGlobalResponse | null>(null)
  const [aberto, setAberto] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (termo.trim().length < 2) {
      setResultados(null)
      return
    }
    const timer = window.setTimeout(async () => {
      setCarregando(true)
      try {
        const data = await apiRequest<BuscaGlobalResponse>(
          `/busca?q=${encodeURIComponent(termo.trim())}`,
        )
        setResultados(data)
        setAberto(true)
      } catch {
        setResultados({ clientes: [], pets: [], servicos: [] })
      } finally {
        setCarregando(false)
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [termo])

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setAberto(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const total =
    (resultados?.clientes.length ?? 0) +
    (resultados?.pets.length ?? 0) +
    (resultados?.servicos.length ?? 0)

  return (
    <div className="global-search" ref={containerRef}>
      <label className="global-search-label">
        <span className="sr-only">Busca global</span>
        <input
          ref={inputRef}
          className="panel-input global-search-input"
          type="search"
          placeholder="Buscar clientes, pets ou serviços… (/ foco)"
          value={termo}
          onChange={(event) => setTermo(event.target.value)}
          onFocus={() => termo.trim().length >= 2 && setAberto(true)}
        />
      </label>
      {aberto && termo.trim().length >= 2 && (
        <div className="global-search-dropdown" role="listbox">
          {carregando && <p className="global-search-hint">Buscando…</p>}
          {!carregando && total === 0 && <p className="global-search-hint">Nenhum resultado.</p>}
          {!carregando && total > 0 && (
            <>
              {resultados!.clientes.length > 0 && (
                <section>
                  <h3 className="global-search-group">Clientes</h3>
                  <ul>
                    {resultados!.clientes.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          className="global-search-item"
                          onClick={() => {
                            onNavigate('clientes')
                            setAberto(false)
                          }}
                        >
                          {c.nome}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {resultados!.pets.length > 0 && (
                <section>
                  <h3 className="global-search-group">Pets</h3>
                  <ul>
                    {resultados!.pets.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          className="global-search-item"
                          onClick={() => {
                            onNavigate('pets')
                            setAberto(false)
                          }}
                        >
                          {p.nome}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {resultados!.servicos.length > 0 && (
                <section>
                  <h3 className="global-search-group">Serviços</h3>
                  <ul>
                    {resultados!.servicos.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          className="global-search-item"
                          onClick={() => {
                            onNavigate('servicos')
                            setAberto(false)
                          }}
                        >
                          {s.nome}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
