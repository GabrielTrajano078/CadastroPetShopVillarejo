import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type Cliente = {
  id: string
  nome: string
  cpf: string
  telefone: string
  endereco: string
}

type Pet = {
  id: string
  nome: string
  especie: string
  raca: string
  idade: number
  clienteId: string
}

type Servico = {
  id: string
  nome: string
  descricao: string
  preco: number
}

type Agendamento = {
  id: string
  petId: string
  servicoId: string
  dataHora: string
  status: string
}

type Atendimento = {
  id: string
  petId: string
  servicoId: string
  observacao: string
  realizadoEm: string
}

type Aba = 'clientes' | 'pets' | 'servicos' | 'agendamentos' | 'historico'

const ABA_LABELS: Record<Aba, string> = {
  clientes: 'Clientes',
  pets: 'Pets',
  servicos: 'Serviços',
  agendamentos: 'Agenda',
  historico: 'Histórico',
}

type AuthPainel = 'login' | 'cadastro'

function toIsoDateTime(localDateTime: string): string {
  return new Date(localDateTime).toISOString().slice(0, 19)
}

/** Base da API: vazio = mesmo host do Vite (usa proxy). Ou defina VITE_API_URL no .env (ex.: http://localhost:8080). */
function apiBaseUrl(): string {
  const env = import.meta.env.VITE_API_URL?.trim()
  if (env) return env.replace(/\/$/, '')
  return ''
}

function App() {
  const [usuario, setUsuario] = useState('atendente')
  const [senha, setSenha] = useState('petshop123')
  const [authPainel, setAuthPainel] = useState<AuthPainel>('login')
  const [cadUsuario, setCadUsuario] = useState('')
  const [cadSenha, setCadSenha] = useState('')
  const [cadSenhaConfirm, setCadSenhaConfirm] = useState('')
  const [logado, setLogado] = useState(false)
  const [abaAtual, setAbaAtual] = useState<Aba>('clientes')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  const [clientes, setClientes] = useState<Cliente[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [servicos, setServicos] = useState<Servico[]>([])
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([])
  const [historico, setHistorico] = useState<Atendimento[]>([])

  const [clienteForm, setClienteForm] = useState({
    nome: '',
    cpf: '',
    telefone: '',
    endereco: '',
  })
  const [petForm, setPetForm] = useState({
    nome: '',
    especie: '',
    raca: '',
    idade: 1,
    clienteId: '',
  })
  const [servicoForm, setServicoForm] = useState({
    nome: '',
    descricao: '',
    preco: 0,
  })
  const [agendamentoForm, setAgendamentoForm] = useState({
    petId: '',
    servicoId: '',
    dataHora: '',
  })
  const [atendimentoForm, setAtendimentoForm] = useState({
    petId: '',
    servicoId: '',
    observacao: '',
  })
  const [petHistoricoId, setPetHistoricoId] = useState('')

  const authHeader = useMemo(() => {
    return `Basic ${btoa(`${usuario}:${senha}`)}`
  }, [usuario, senha])

  async function apiRequest(path: string, options?: RequestInit, authorization?: string) {
    const prefix = apiBaseUrl() ? `${apiBaseUrl()}/api` : '/api'
    const authValue = authorization ?? authHeader
    const response = await fetch(`${prefix}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: authValue,
        ...(options?.headers ?? {}),
      },
    })

    if (!response.ok) {
      let errorMessage = `Erro ${response.status}`
      try {
        const body = await response.json()
        if (body?.message) {
          errorMessage = body.message
        }
      } catch {
        // ignore parse error
      }
      throw new Error(errorMessage)
    }

    if (response.status === 204) {
      return null
    }

    return response.json()
  }

  async function carregarDadosIniciais(authorization?: string): Promise<boolean> {
    setCarregando(true)
    setErro('')
    try {
      const [clientesData, petsData, servicosData, agendamentosData] = await Promise.all([
        apiRequest('/clientes', undefined, authorization),
        apiRequest('/pets', undefined, authorization),
        apiRequest('/servicos', undefined, authorization),
        apiRequest('/agendamentos', undefined, authorization),
      ])

      setClientes(clientesData)
      setPets(petsData)
      setServicos(servicosData)
      setAgendamentos(agendamentosData)
      setMensagem('Dados carregados com sucesso.')
      return true
    } catch (requestError) {
      const msg =
        requestError instanceof Error
          ? requestError.message
          : 'Falha ao conectar com o backend.'
      setErro(msg)
      return false
    } finally {
      setCarregando(false)
    }
  }

  async function onLogin(event: FormEvent) {
    event.preventDefault()
    setMensagem('')
    const ok = await carregarDadosIniciais()
    if (ok) {
      setLogado(true)
    }
  }

  async function onCadastroUsuario(event: FormEvent) {
    event.preventDefault()
    setMensagem('')
    setErro('')
    if (!cadUsuario.trim()) {
      setErro('Escolha um nome de usuário.')
      return
    }
    if (cadSenha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.')
      return
    }
    if (cadSenha !== cadSenhaConfirm) {
      setErro('As senhas não coincidem.')
      return
    }
    const authorization = `Basic ${btoa(`${cadUsuario}:${cadSenha}`)}`
    const ok = await carregarDadosIniciais(authorization)
    if (ok) {
      setUsuario(cadUsuario)
      setSenha(cadSenha)
      setLogado(true)
      setMensagem(`Olá, ${cadUsuario.trim()} — acesso liberado ao painel.`)
    }
  }

  function mudarPainelAuth(painel: AuthPainel) {
    setAuthPainel(painel)
    setErro('')
    setMensagem('')
  }

  async function cadastrarCliente(event: FormEvent) {
    event.preventDefault()
    setErro('')
    try {
      const novo = await apiRequest('/clientes', {
        method: 'POST',
        body: JSON.stringify(clienteForm),
      })
      setClientes((prev) => [...prev, novo])
      setClienteForm({ nome: '', cpf: '', telefone: '', endereco: '' })
      setMensagem('Cliente cadastrado com sucesso.')
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao cadastrar cliente.')
    }
  }

  async function excluirCliente(clienteId: string) {
    const cliente = clientes.find((c) => c.id === clienteId)
    if (
      !window.confirm(
        cliente
          ? `Excluir ${cliente.nome}? Os pets deste cliente e agendamentos vinculados a eles também serão removidos.`
          : 'Excluir este cliente?',
      )
    ) {
      return
    }
    setErro('')
    setMensagem('')
    const idsPetsRemovidos = pets.filter((p) => p.clienteId === clienteId).map((p) => p.id)
    try {
      await apiRequest(`/clientes/${encodeURIComponent(clienteId)}`, { method: 'DELETE' })
      setClientes((prev) => prev.filter((c) => c.id !== clienteId))
      setPets((prev) => prev.filter((p) => p.clienteId !== clienteId))
      setAgendamentos((prev) => prev.filter((a) => !idsPetsRemovidos.includes(a.petId)))
      setHistorico((prev) => prev.filter((h) => !idsPetsRemovidos.includes(h.petId)))
      setPetForm((f) => (f.clienteId === clienteId ? { ...f, clienteId: '' } : f))
      setAgendamentoForm((f) => (idsPetsRemovidos.includes(f.petId) ? { ...f, petId: '' } : f))
      setAtendimentoForm((f) => (idsPetsRemovidos.includes(f.petId) ? { ...f, petId: '' } : f))
      if (idsPetsRemovidos.includes(petHistoricoId)) {
        setPetHistoricoId('')
        setHistorico([])
      }
      setMensagem('Cliente excluído.')
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao excluir cliente.')
    }
  }

  async function cadastrarPet(event: FormEvent) {
    event.preventDefault()
    setErro('')
    try {
      const novo = await apiRequest('/pets', {
        method: 'POST',
        body: JSON.stringify({
          ...petForm,
          idade: Number(petForm.idade),
        }),
      })
      setPets((prev) => [...prev, novo])
      setPetForm({ nome: '', especie: '', raca: '', idade: 1, clienteId: '' })
      setMensagem('Pet cadastrado com sucesso.')
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao cadastrar pet.')
    }
  }

  async function cadastrarServico(event: FormEvent) {
    event.preventDefault()
    setErro('')
    try {
      const novo = await apiRequest('/servicos', {
        method: 'POST',
        body: JSON.stringify({
          ...servicoForm,
          preco: Number(servicoForm.preco),
        }),
      })
      setServicos((prev) => [...prev, novo])
      setServicoForm({ nome: '', descricao: '', preco: 0 })
      setMensagem('Servico cadastrado com sucesso.')
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao cadastrar servico.')
    }
  }

  async function cadastrarAgendamento(event: FormEvent) {
    event.preventDefault()
    setErro('')
    try {
      const novo = await apiRequest('/agendamentos', {
        method: 'POST',
        body: JSON.stringify({
          ...agendamentoForm,
          dataHora: toIsoDateTime(agendamentoForm.dataHora),
        }),
      })
      setAgendamentos((prev) => [...prev, novo])
      setAgendamentoForm({ petId: '', servicoId: '', dataHora: '' })
      setMensagem('Agendamento criado com sucesso.')
    } catch (requestError) {
      setErro(
        requestError instanceof Error ? requestError.message : 'Erro ao criar agendamento.',
      )
    }
  }

  async function registrarAtendimento(event: FormEvent) {
    event.preventDefault()
    setErro('')
    try {
      await apiRequest('/atendimentos', {
        method: 'POST',
        body: JSON.stringify(atendimentoForm),
      })
      setAtendimentoForm({ petId: '', servicoId: '', observacao: '' })
      setMensagem('Atendimento registrado com sucesso.')
    } catch (requestError) {
      setErro(
        requestError instanceof Error ? requestError.message : 'Erro ao registrar atendimento.',
      )
    }
  }

  async function buscarHistorico(event: FormEvent) {
    event.preventDefault()
    setErro('')
    try {
      const data = await apiRequest(`/pets/${petHistoricoId}/historico`)
      setHistorico(data)
      setMensagem('Historico carregado.')
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao buscar historico.')
    }
  }

  function nomePet(petId: string): string {
    return pets.find((pet) => pet.id === petId)?.nome ?? petId
  }

  function nomeServico(servicoId: string): string {
    return servicos.find((servico) => servico.id === servicoId)?.nome ?? servicoId
  }

  function nomeCliente(clienteId: string): string {
    return clientes.find((cliente) => cliente.id === clienteId)?.nome ?? clienteId
  }

  if (!logado) {
    return (
      <div className="auth-shell">
        <span className="auth-decor auth-blob auth-blob--1" aria-hidden />
        <span className="auth-decor auth-blob auth-blob--2" aria-hidden />
        <span className="auth-decor auth-blob auth-blob--3" aria-hidden />

        <main className="auth-panel-wrap">
          <div className={authPainel === 'cadastro' ? 'auth-card auth-card--cadastro' : 'auth-card'}>
            <div className="auth-brand">
              <img
                className="auth-logo"
                src="/logo-villarejo.png"
                alt="Villarejo pet shop e spa"
                width={200}
                height={120}
              />
              {authPainel === 'login' && (
                <p className="auth-tagline">
                  Cuide dos pets com carinho — seu painel completo para clientes, serviços e agenda.
                </p>
              )}
            </div>

            <div className="auth-tabs" role="tablist" aria-label="Acesso ao sistema">
              <button
                type="button"
                role="tab"
                aria-selected={authPainel === 'login'}
                className={authPainel === 'login' ? 'auth-tab auth-tab--active' : 'auth-tab'}
                onClick={() => mudarPainelAuth('login')}
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authPainel === 'cadastro'}
                className={authPainel === 'cadastro' ? 'auth-tab auth-tab--active' : 'auth-tab'}
                onClick={() => mudarPainelAuth('cadastro')}
              >
                Cadastrar usuário
              </button>
            </div>

            {authPainel === 'login' ? (
              <form className="auth-form" onSubmit={onLogin}>
                <label className="auth-label">
                  Usuário
                  <input
                    className="auth-input"
                    value={usuario}
                    onChange={(event) => setUsuario(event.target.value)}
                    autoComplete="username"
                    required
                  />
                </label>
                <label className="auth-label">
                  Senha
                  <input
                    className="auth-input"
                    type="password"
                    value={senha}
                    onChange={(event) => setSenha(event.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </label>
                <button className="auth-btn auth-btn--primary" type="submit" disabled={carregando}>
                  {carregando ? 'Entrando…' : 'Entrar no painel'}
                </button>
                <p className="auth-hint">
                  Exemplo de acesso: usuário <strong>atendente</strong> e senha <strong>petshop123</strong>, quando
                  liberados para o sistema.
                </p>
              </form>
            ) : (
              <form className="auth-form auth-form--cadastro" onSubmit={onCadastroUsuario}>
                <header className="auth-cadastro-intro">
                  <h2 className="auth-cadastro-title">Cadastro de usuário</h2>
                  <p className="auth-cadastro-lead">
                    Preencha os dados abaixo para criar suas credenciais e entrar no sistema.
                  </p>
                </header>

                <section className="auth-section auth-section--solo" aria-labelledby="cadastro-sec-usuario">
                  <h3 id="cadastro-sec-usuario" className="auth-section-title auth-section-title--solo">
                    Seu acesso ao painel
                  </h3>
                  <p className="auth-section-desc auth-section-desc--solo">
                    Use um usuário fácil de lembrar e uma senha com pelo menos 6 caracteres.
                  </p>
                  <div className="auth-fields-stack">
                    <label className="auth-label">
                      Usuário
                      <input
                        className="auth-input auth-input--elevated"
                        value={cadUsuario}
                        onChange={(event) => setCadUsuario(event.target.value)}
                        placeholder="Ex.: maria.atendimento"
                        autoComplete="username"
                        required
                      />
                    </label>
                    <div className="auth-password-pair">
                      <label className="auth-label">
                        Senha
                        <input
                          className="auth-input auth-input--elevated"
                          type="password"
                          value={cadSenha}
                          onChange={(event) => setCadSenha(event.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          autoComplete="new-password"
                          required
                          minLength={6}
                        />
                      </label>
                      <label className="auth-label">
                        Confirmar senha
                        <input
                          className="auth-input auth-input--elevated"
                          type="password"
                          value={cadSenhaConfirm}
                          onChange={(event) => setCadSenhaConfirm(event.target.value)}
                          placeholder="Repita a senha"
                          autoComplete="new-password"
                          required
                          minLength={6}
                        />
                      </label>
                    </div>
                  </div>
                </section>

                <div className="auth-submit-wrap">
                  <button className="auth-btn auth-btn--accent auth-btn--cadastro" type="submit" disabled={carregando}>
                    <span className="auth-btn-label">{carregando ? 'Validando…' : 'Cadastrar e entrar'}</span>
                    {!carregando && (
                      <span className="auth-btn-sub">Continuar para o painel</span>
                    )}
                  </button>
                </div>

                <div className="auth-callout" role="note">
                  <span className="auth-callout-icon" aria-hidden>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M12 16v-4M12 8h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <p>
                    Apenas combinações de usuário e senha autorizadas neste sistema conseguem abrir o painel após o
                    envio do formulário.
                  </p>
                </div>
              </form>
            )}

            {erro && <p className="auth-alert auth-alert--error">{erro}</p>}
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="panel-shell">
      <main className="container panel-main">
        <header className="panel-header">
          <div className="panel-header-brand">
            <img className="panel-logo" src="/logo-villarejo.png" alt="" width={56} height={56} />
            <div className="panel-header-text">
              <h1 className="panel-title">Painel Pet Shop</h1>
              <p className="panel-subtitle">Clientes, pets, serviços e agenda em um só lugar.</p>
            </div>
          </div>
          <button
            type="button"
            className="panel-signout"
            onClick={() => {
              setLogado(false)
              setMensagem('')
              setErro('')
            }}
          >
            Sair
          </button>
        </header>

        <nav className="panel-tabs" role="tablist" aria-label="Seções do painel">
          {(['clientes', 'pets', 'servicos', 'agendamentos', 'historico'] as Aba[]).map((aba) => (
            <button
              key={aba}
              type="button"
              role="tab"
              aria-selected={aba === abaAtual}
              className={aba === abaAtual ? 'panel-tab panel-tab--active' : 'panel-tab'}
              onClick={() => setAbaAtual(aba)}
            >
              {ABA_LABELS[aba]}
            </button>
          ))}
        </nav>

        {mensagem && <div className="panel-flash panel-flash--success">{mensagem}</div>}
        {erro && <div className="panel-flash panel-flash--error">{erro}</div>}

      {abaAtual === 'clientes' && (
        <section className="content-grid">
          <form className="card panel-card panel-card--form form-grid" onSubmit={cadastrarCliente}>
            <h2 className="panel-card-title">Novo cliente</h2>
            <p className="panel-card-lead">Cadastre tutores para vincular pets e histórico.</p>
            <label className="panel-field-label">
              Nome completo
              <input
                className="panel-input"
                value={clienteForm.nome}
                onChange={(event) => setClienteForm({ ...clienteForm, nome: event.target.value })}
                required
              />
            </label>
            <label className="panel-field-label">
              CPF
              <input
                className="panel-input"
                value={clienteForm.cpf}
                onChange={(event) => setClienteForm({ ...clienteForm, cpf: event.target.value })}
                required
              />
            </label>
            <label className="panel-field-label">
              Telefone
              <input
                className="panel-input"
                value={clienteForm.telefone}
                onChange={(event) =>
                  setClienteForm({ ...clienteForm, telefone: event.target.value })
                }
                required
              />
            </label>
            <label className="panel-field-label">
              Endereço
              <input
                className="panel-input"
                value={clienteForm.endereco}
                onChange={(event) =>
                  setClienteForm({ ...clienteForm, endereco: event.target.value })
                }
                required
              />
            </label>
            <button className="panel-submit" type="submit">
              Cadastrar cliente
            </button>
          </form>
          <div className="card panel-card">
            <div className="panel-card-toolbar">
              <h2 className="panel-card-title panel-card-title--plain">Clientes cadastrados</h2>
              <span className="panel-badge">{clientes.length}</span>
            </div>
            {clientes.length === 0 ? (
              <p className="panel-empty">Nenhum cliente ainda. Use o formulário ao lado para cadastrar.</p>
            ) : (
              <ul className="panel-data-list">
                {clientes.map((cliente) => (
                  <li key={cliente.id} className="panel-data-row panel-data-row--actions">
                    <div className="panel-data-row-body">
                      <div className="panel-data-row-main">
                        <span className="panel-data-name">{cliente.nome}</span>
                        <span className="panel-data-chip">CPF {cliente.cpf}</span>
                      </div>
                      <div className="panel-data-meta">
                        {cliente.telefone} · {cliente.endereco}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="panel-delete-btn"
                      aria-label={`Excluir cliente ${cliente.nome}`}
                      title="Excluir cliente"
                      onClick={() => void excluirCliente(cliente.id)}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {abaAtual === 'pets' && (
        <section className="content-grid">
          <form className="card panel-card panel-card--form form-grid" onSubmit={cadastrarPet}>
            <h2 className="panel-card-title">Novo pet</h2>
            <p className="panel-card-lead">Associe cada animal a um cliente responsável.</p>
            <label className="panel-field-label">
              Nome
              <input
                className="panel-input"
                value={petForm.nome}
                onChange={(event) => setPetForm({ ...petForm, nome: event.target.value })}
                required
              />
            </label>
            <label className="panel-field-label">
              Espécie
              <input
                className="panel-input"
                value={petForm.especie}
                onChange={(event) => setPetForm({ ...petForm, especie: event.target.value })}
                required
              />
            </label>
            <label className="panel-field-label">
              Raça
              <input
                className="panel-input"
                value={petForm.raca}
                onChange={(event) => setPetForm({ ...petForm, raca: event.target.value })}
                required
              />
            </label>
            <label className="panel-field-label">
              Idade (anos)
              <input
                className="panel-input"
                type="number"
                min={0}
                value={petForm.idade}
                onChange={(event) =>
                  setPetForm({ ...petForm, idade: Number(event.target.value) })
                }
                required
              />
            </label>
            <label className="panel-field-label">
              Cliente responsável
              <select
                className="panel-input"
                value={petForm.clienteId}
                onChange={(event) => setPetForm({ ...petForm, clienteId: event.target.value })}
                required
              >
                <option value="">Selecione</option>
                {clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nome}
                  </option>
                ))}
              </select>
            </label>
            <button className="panel-submit" type="submit">
              Cadastrar pet
            </button>
          </form>
          <div className="card panel-card">
            <div className="panel-card-toolbar">
              <h2 className="panel-card-title panel-card-title--plain">Pets cadastrados</h2>
              <span className="panel-badge">{pets.length}</span>
            </div>
            {pets.length === 0 ? (
              <p className="panel-empty">Nenhum pet cadastrado. Cadastre clientes primeiro, depois os pets.</p>
            ) : (
              <ul className="panel-data-list">
                {pets.map((pet) => (
                  <li key={pet.id} className="panel-data-row">
                    <div className="panel-data-row-main">
                      <span className="panel-data-name">{pet.nome}</span>
                      <span className="panel-data-chip">
                        {pet.especie} · {pet.raca}
                      </span>
                    </div>
                    <div className="panel-data-meta">
                      {pet.idade} anos · tutor {nomeCliente(pet.clienteId)}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {abaAtual === 'servicos' && (
        <section className="content-grid">
          <form className="card panel-card panel-card--form form-grid" onSubmit={cadastrarServico}>
            <h2 className="panel-card-title">Novo serviço</h2>
            <p className="panel-card-lead">Banho, tosa, spa — cadastre preços e descrições claras.</p>
            <label className="panel-field-label">
              Nome
              <input
                className="panel-input"
                value={servicoForm.nome}
                onChange={(event) => setServicoForm({ ...servicoForm, nome: event.target.value })}
                required
              />
            </label>
            <label className="panel-field-label">
              Descrição
              <input
                className="panel-input"
                value={servicoForm.descricao}
                onChange={(event) =>
                  setServicoForm({ ...servicoForm, descricao: event.target.value })
                }
                required
              />
            </label>
            <label className="panel-field-label">
              Preço (R$)
              <input
                className="panel-input"
                type="number"
                min={0}
                step="0.01"
                value={servicoForm.preco}
                onChange={(event) =>
                  setServicoForm({ ...servicoForm, preco: Number(event.target.value) })
                }
                required
              />
            </label>
            <button className="panel-submit" type="submit">
              Cadastrar serviço
            </button>
          </form>
          <div className="card panel-card">
            <div className="panel-card-toolbar">
              <h2 className="panel-card-title panel-card-title--plain">Serviços cadastrados</h2>
              <span className="panel-badge">{servicos.length}</span>
            </div>
            {servicos.length === 0 ? (
              <p className="panel-empty">Nenhum serviço. Cadastre banho, tosa ou outros itens da sua lista.</p>
            ) : (
              <ul className="panel-data-list">
                {servicos.map((servico) => (
                  <li key={servico.id} className="panel-data-row">
                    <div className="panel-data-row-main">
                      <span className="panel-data-name">{servico.nome}</span>
                      <span className="panel-data-chip panel-data-chip--sky">
                        R$ {servico.preco.toFixed(2)}
                      </span>
                    </div>
                    <div className="panel-data-meta">{servico.descricao}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {abaAtual === 'agendamentos' && (
        <section className="content-grid">
          <form className="card panel-card panel-card--form form-grid" onSubmit={cadastrarAgendamento}>
            <h2 className="panel-card-title">Novo agendamento</h2>
            <p className="panel-card-lead">Combine pet, serviço e horário em poucos cliques.</p>
            <label className="panel-field-label">
              Pet
              <select
                className="panel-input"
                value={agendamentoForm.petId}
                onChange={(event) =>
                  setAgendamentoForm({ ...agendamentoForm, petId: event.target.value })
                }
                required
              >
                <option value="">Selecione</option>
                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="panel-field-label">
              Serviço
              <select
                className="panel-input"
                value={agendamentoForm.servicoId}
                onChange={(event) =>
                  setAgendamentoForm({ ...agendamentoForm, servicoId: event.target.value })
                }
                required
              >
                <option value="">Selecione</option>
                {servicos.map((servico) => (
                  <option key={servico.id} value={servico.id}>
                    {servico.nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="panel-field-label">
              Data e hora
              <input
                className="panel-input"
                type="datetime-local"
                value={agendamentoForm.dataHora}
                onChange={(event) =>
                  setAgendamentoForm({ ...agendamentoForm, dataHora: event.target.value })
                }
                required
              />
            </label>
            <button className="panel-submit" type="submit">
              Agendar serviço
            </button>
          </form>

          <div className="card panel-card panel-card--form form-grid">
            <h2 className="panel-card-title">Registrar atendimento</h2>
            <p className="panel-card-lead">Marque o que já foi realizado e anote observações.</p>
            <form className="form-grid" onSubmit={registrarAtendimento}>
              <label className="panel-field-label">
                Pet
                <select
                  className="panel-input"
                  value={atendimentoForm.petId}
                  onChange={(event) =>
                    setAtendimentoForm({ ...atendimentoForm, petId: event.target.value })
                  }
                  required
                >
                  <option value="">Selecione</option>
                  {pets.map((pet) => (
                    <option key={pet.id} value={pet.id}>
                      {pet.nome}
                    </option>
                  ))}
                </select>
              </label>
              <label className="panel-field-label">
                Serviço
                <select
                  className="panel-input"
                  value={atendimentoForm.servicoId}
                  onChange={(event) =>
                    setAtendimentoForm({ ...atendimentoForm, servicoId: event.target.value })
                  }
                  required
                >
                  <option value="">Selecione</option>
                  {servicos.map((servico) => (
                    <option key={servico.id} value={servico.id}>
                      {servico.nome}
                    </option>
                  ))}
                </select>
              </label>
              <label className="panel-field-label">
                Observação
                <textarea
                  className="panel-input panel-input--textarea"
                  rows={3}
                  value={atendimentoForm.observacao}
                  onChange={(event) =>
                    setAtendimentoForm({ ...atendimentoForm, observacao: event.target.value })
                  }
                />
              </label>
              <button className="panel-submit panel-submit--secondary" type="submit">
                Registrar atendimento
              </button>
            </form>
          </div>

          <div className="card panel-card full-width">
            <div className="panel-card-toolbar">
              <h2 className="panel-card-title panel-card-title--plain">Agenda</h2>
              <span className="panel-badge">{agendamentos.length}</span>
            </div>
            {agendamentos.length === 0 ? (
              <p className="panel-empty">Sem agendamentos. Crie o primeiro horário acima.</p>
            ) : (
              <ul className="panel-data-list">
                {agendamentos.map((agendamento) => (
                  <li key={agendamento.id} className="panel-data-row">
                    <div className="panel-data-row-main">
                      <span className="panel-data-name">{nomePet(agendamento.petId)}</span>
                      <span className="panel-data-chip">{nomeServico(agendamento.servicoId)}</span>
                    </div>
                    <div className="panel-data-meta panel-data-meta--split">
                      <span>{new Date(agendamento.dataHora).toLocaleString()}</span>
                      <span className="panel-status">{agendamento.status}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {abaAtual === 'historico' && (
        <section className="content-grid">
          <form className="card panel-card panel-card--form form-grid" onSubmit={buscarHistorico}>
            <h2 className="panel-card-title">Histórico por pet</h2>
            <p className="panel-card-lead">Veja todos os atendimentos já registrados para o animal.</p>
            <label className="panel-field-label">
              Pet
              <select
                className="panel-input"
                value={petHistoricoId}
                onChange={(event) => setPetHistoricoId(event.target.value)}
                required
              >
                <option value="">Selecione</option>
                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.nome}
                  </option>
                ))}
              </select>
            </label>
            <button className="panel-submit" type="submit">
              Buscar histórico
            </button>
          </form>
          <div className="card panel-card">
            <div className="panel-card-toolbar">
              <h2 className="panel-card-title panel-card-title--plain">Atendimentos</h2>
              <span className="panel-badge">{historico.length}</span>
            </div>
            {historico.length === 0 ? (
              <p className="panel-empty">Escolha um pet e busque para ver o histórico aqui.</p>
            ) : (
              <ul className="panel-data-list">
                {historico.map((item) => (
                  <li key={item.id} className="panel-data-row">
                    <div className="panel-data-row-main">
                      <span className="panel-data-name">{nomeServico(item.servicoId)}</span>
                      <span className="panel-data-chip panel-data-chip--muted">
                        {new Date(item.realizadoEm).toLocaleString()}
                      </span>
                    </div>
                    <div className="panel-data-meta">{item.observacao || 'Sem observação'}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
      </main>
    </div>
  )
}

export default App
