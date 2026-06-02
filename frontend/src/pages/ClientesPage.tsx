import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { apiRequest } from '../api/client'
import { CampoBusca } from '../components/ui/CampoBusca'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { IconeEditar } from '../components/ui/IconeEditar'
import { LoadingButton } from '../components/ui/LoadingButton'
import { Modal } from '../components/ui/Modal'
import { PaginatedList } from '../components/ui/PaginatedList'
import { Skeleton } from '../components/ui/Skeleton'
import { SuccessDialog } from '../components/ui/SuccessDialog'
import { isAdmin, useAuth } from '../context/AuthContext'
import { useFlash } from '../context/FlashContext'
import { useRefresh } from '../context/RefreshContext'
import { useDebouncedValue, usePagedResource } from '../hooks/usePagedResource'
import {
  EDICAO_SUCESSO_MENSAGEM,
  type Cliente,
  type EdicaoSucessoTipo,
} from '../types/models'
import { isValidCpf, maskCpf, maskTelefone, unmask } from '../utils/masks'
import { validateRequired, validateTelefone } from '../utils/validation'

type ConfirmState = { id: string; nome: string } | null

export function ClientesPage() {
  const { role } = useAuth()
  const { setMensagem, setErro } = useFlash()
  const { version, refreshAll } = useRefresh()
  const [buscaClientes, setBuscaClientes] = useState('')
  const buscaDebounced = useDebouncedValue(buscaClientes)
  const {
    items: clientes,
    page,
    setPage,
    totalPages,
    totalElements,
    carregando,
    recarregar,
  } = usePagedResource<Cliente>('/clientes', 10, [version, buscaDebounced], buscaDebounced)
  const [clienteForm, setClienteForm] = useState({ nome: '', cpf: '', telefone: '', endereco: '' })
  const [clienteEditandoId, setClienteEditandoId] = useState<string | null>(null)
  const [clienteEditForm, setClienteEditForm] = useState({ nome: '', cpf: '', telefone: '', endereco: '' })
  const [edicaoSucessoTipo, setEdicaoSucessoTipo] = useState<EdicaoSucessoTipo | null>(null)
  const [confirmExcluir, setConfirmExcluir] = useState<ConfirmState>(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    void recarregar()
  }, [version, recarregar])

  function fecharModalEdicaoCliente() {
    setClienteEditandoId(null)
    setClienteEditForm({ nome: '', cpf: '', telefone: '', endereco: '' })
  }

  function iniciarEdicaoCliente(cliente: Cliente) {
    setErro('')
    setMensagem('')
    setClienteEditandoId(cliente.id)
    setClienteEditForm({
      nome: cliente.nome,
      cpf: maskCpf(cliente.cpf),
      telefone: maskTelefone(cliente.telefone),
      endereco: cliente.endereco,
    })
  }

  function payloadCliente(form: typeof clienteForm) {
    return {
      nome: form.nome.trim(),
      cpf: unmask(form.cpf),
      telefone: unmask(form.telefone),
      endereco: form.endereco.trim(),
    }
  }

  function validarFormulario(form: typeof clienteForm): boolean {
    const required = validateRequired(
      { nome: form.nome, cpf: form.cpf, telefone: form.telefone, endereco: form.endereco },
      { nome: 'Nome', cpf: 'CPF', telefone: 'Telefone', endereco: 'Endereço' },
    )
    if (required) {
      setErro(required)
      return false
    }
    if (!isValidCpf(form.cpf)) {
      setErro('CPF inválido.')
      return false
    }
    const telErro = validateTelefone(form.telefone)
    if (telErro) {
      setErro(telErro)
      return false
    }
    return true
  }

  async function cadastrarCliente(event: FormEvent) {
    event.preventDefault()
    setErro('')
    if (!validarFormulario(clienteForm)) return
    setSalvando(true)
    try {
      await apiRequest<Cliente>('/clientes', {
        method: 'POST',
        body: JSON.stringify(payloadCliente(clienteForm)),
      })
      setClienteForm({ nome: '', cpf: '', telefone: '', endereco: '' })
      setMensagem('Cliente cadastrado com sucesso.')
      refreshAll()
      void recarregar()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao cadastrar cliente.')
    } finally {
      setSalvando(false)
    }
  }

  async function salvarEdicaoCliente(event: FormEvent) {
    event.preventDefault()
    if (!clienteEditandoId) return
    setErro('')
    if (!validarFormulario(clienteEditForm)) return
    setSalvando(true)
    try {
      await apiRequest<Cliente>(`/clientes/${encodeURIComponent(clienteEditandoId)}`, {
        method: 'PUT',
        body: JSON.stringify(payloadCliente(clienteEditForm)),
      })
      fecharModalEdicaoCliente()
      setEdicaoSucessoTipo('cliente')
      refreshAll()
      void recarregar()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao atualizar cliente.')
    } finally {
      setSalvando(false)
    }
  }

  async function excluirClienteConfirmado() {
    if (!confirmExcluir) return
    const clienteId = confirmExcluir.id
    setConfirmExcluir(null)
    setErro('')
    setMensagem('')
    try {
      await apiRequest(`/clientes/${encodeURIComponent(clienteId)}`, { method: 'DELETE' })
      setMensagem('Cliente excluído.')
      refreshAll()
      void recarregar()
      if (clienteEditandoId === clienteId) fecharModalEdicaoCliente()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao excluir cliente.')
    }
  }

  if (carregando && clientes.length === 0) {
    return <Skeleton lines={5} />
  }

  const podeExcluir = isAdmin(role)

  return (
    <>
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
              onChange={(event) => setClienteForm({ ...clienteForm, cpf: maskCpf(event.target.value) })}
              placeholder="000.000.000-00"
              required
            />
          </label>
          <label className="panel-field-label">
            Telefone
            <input
              className="panel-input"
              value={clienteForm.telefone}
              onChange={(event) =>
                setClienteForm({ ...clienteForm, telefone: maskTelefone(event.target.value) })
              }
              placeholder="(00) 00000-0000"
              required
            />
          </label>
          <label className="panel-field-label">
            Endereço
            <input
              className="panel-input"
              value={clienteForm.endereco}
              onChange={(event) => setClienteForm({ ...clienteForm, endereco: event.target.value })}
              required
            />
          </label>
          <LoadingButton loading={salvando} loadingLabel="Salvando…">
            Cadastrar cliente
          </LoadingButton>
        </form>

        <div className="card panel-card">
          <div className="panel-card-toolbar">
            <h2 className="panel-card-title panel-card-title--plain">Clientes cadastrados</h2>
            <span className="panel-badge">{totalElements}</span>
          </div>
          <CampoBusca
            valor={buscaClientes}
            onChange={setBuscaClientes}
            placeholder="Buscar por nome, CPF, telefone..."
            label="Buscar clientes"
          />
          {clientes.length === 0 ? (
            <EmptyState
              title={buscaDebounced ? 'Nenhum resultado' : 'Nenhum cliente cadastrado'}
              description={
                buscaDebounced
                  ? 'Tente outro termo na busca.'
                  : 'Comece cadastrando o primeiro tutor no formulário ao lado.'
              }
            />
          ) : (
            <PaginatedList
              items={clientes}
              page={page}
              onPageChange={setPage}
              totalPages={totalPages}
              totalElements={totalElements}
              serverSide
              renderItem={(cliente) => (
                <li key={cliente.id} className="panel-data-row panel-data-row--actions">
                  <div className="panel-data-row-body">
                    <div className="panel-data-row-main">
                      <span className="panel-data-name">{cliente.nome}</span>
                      <span className="panel-data-chip">CPF {maskCpf(cliente.cpf)}</span>
                      <span className="panel-data-chip panel-data-chip--sky">
                        {cliente.quantidadePets ?? 0} pets
                      </span>
                    </div>
                    <div className="panel-data-meta">
                      {maskTelefone(cliente.telefone)} · {cliente.endereco}
                    </div>
                  </div>
                  <div className="panel-row-actions">
                    <button
                      type="button"
                      className="panel-edit-btn"
                      aria-label={`Editar cliente ${cliente.nome}`}
                      title="Editar cliente"
                      onClick={() => iniciarEdicaoCliente(cliente)}
                    >
                      <IconeEditar />
                    </button>
                    {podeExcluir && (
                      <button
                        type="button"
                        className="panel-delete-btn"
                        aria-label={`Excluir cliente ${cliente.nome}`}
                        title="Excluir cliente"
                        onClick={() => setConfirmExcluir({ id: cliente.id, nome: cliente.nome })}
                      >
                        ×
                      </button>
                    )}
                  </div>
                </li>
              )}
            />
          )}
        </div>
      </section>

      <Modal
        open={!!clienteEditandoId}
        onClose={fecharModalEdicaoCliente}
        title="Editar cliente"
        lead="Altere os dados do tutor e salve as mudanças."
        titleId="modal-editar-cliente-title"
      >
        <form className="panel-modal-form form-grid" onSubmit={salvarEdicaoCliente}>
          <label className="panel-field-label">
            Nome completo
            <input
              className="panel-input"
              value={clienteEditForm.nome}
              onChange={(event) => setClienteEditForm({ ...clienteEditForm, nome: event.target.value })}
              required
              autoFocus
            />
          </label>
          <label className="panel-field-label">
            CPF
            <input
              className="panel-input"
              value={clienteEditForm.cpf}
              onChange={(event) =>
                setClienteEditForm({ ...clienteEditForm, cpf: maskCpf(event.target.value) })
              }
              required
            />
          </label>
          <label className="panel-field-label">
            Telefone
            <input
              className="panel-input"
              value={clienteEditForm.telefone}
              onChange={(event) =>
                setClienteEditForm({ ...clienteEditForm, telefone: maskTelefone(event.target.value) })
              }
              required
            />
          </label>
          <label className="panel-field-label">
            Endereço
            <input
              className="panel-input"
              value={clienteEditForm.endereco}
              onChange={(event) =>
                setClienteEditForm({ ...clienteEditForm, endereco: event.target.value })
              }
              required
            />
          </label>
          <div className="panel-form-actions">
            <LoadingButton loading={salvando} loadingLabel="Salvando…">
              Salvar alterações
            </LoadingButton>
            <button className="panel-cancel-btn" type="button" onClick={fecharModalEdicaoCliente}>
              Cancelar
            </button>
          </div>
        </form>
      </Modal>

      <SuccessDialog
        open={edicaoSucessoTipo === 'cliente'}
        message={EDICAO_SUCESSO_MENSAGEM.cliente}
        onClose={() => setEdicaoSucessoTipo(null)}
      />

      <ConfirmDialog
        open={!!confirmExcluir}
        title="Excluir cliente"
        message={
          confirmExcluir
            ? `Excluir ${confirmExcluir.nome}? Os pets deste cliente e agendamentos vinculados a eles também serão removidos.`
            : ''
        }
        confirmLabel="Excluir"
        onConfirm={() => void excluirClienteConfirmado()}
        onCancel={() => setConfirmExcluir(null)}
        destructive
      />
    </>
  )
}
