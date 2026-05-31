import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { LoadingButton } from '../components/ui/LoadingButton'

type AuthPainel = 'login' | 'cadastro'

export function AuthPage() {
  const { login, register } = useAuth()
  const [authPainel, setAuthPainel] = useState<AuthPainel>('login')
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [cadUsuario, setCadUsuario] = useState('')
  const [cadSenha, setCadSenha] = useState('')
  const [cadSenhaConfirm, setCadSenhaConfirm] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  function mudarPainelAuth(painel: AuthPainel) {
    setAuthPainel(painel)
    setErro('')
  }

  async function onLogin(event: FormEvent) {
    event.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      await login(usuario, senha)
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Falha ao entrar.')
    } finally {
      setCarregando(false)
    }
  }

  async function onCadastroUsuario(event: FormEvent) {
    event.preventDefault()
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
    setCarregando(true)
    try {
      await register(cadUsuario, cadSenha)
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Falha ao cadastrar.')
    } finally {
      setCarregando(false)
    }
  }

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
              <LoadingButton
                className="auth-btn auth-btn--primary"
                loading={carregando}
                loadingLabel="Entrando…"
              >
                Entrar no painel
              </LoadingButton>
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
                <LoadingButton
                  className="auth-btn auth-btn--accent auth-btn--cadastro"
                  loading={carregando}
                  loadingLabel="Validando…"
                >
                  <span className="auth-btn-label">Cadastrar e entrar</span>
                </LoadingButton>
              </div>
            </form>
          )}

          {erro && <p className="auth-alert auth-alert--error">{erro}</p>}
        </div>
      </main>
    </div>
  )
}
