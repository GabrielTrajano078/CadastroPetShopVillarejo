import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { apiRequest, fetchAllPages } from '../api/client'
import { CampoBusca } from '../components/ui/CampoBusca'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { IconeEditar } from '../components/ui/IconeEditar'
import { LoadingButton } from '../components/ui/LoadingButton'
import { Modal } from '../components/ui/Modal'
import { SuccessDialog } from '../components/ui/SuccessDialog'
import { useFlash } from '../context/FlashContext'
import {
  EDICAO_SUCESSO_MENSAGEM,
  correspondeBusca,
  normalizarBusca,
  type Cliente,
  type EdicaoSucessoTipo,
} from '../types/models'
import { isValidCpf, maskCpf, maskTelefone, unmask } from '../utils/masks'

type ConfirmState = { id: string; nome: string } | null

export function ClientesPage() {
  const { setMensagem, setErro } = useFlash()
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [buscaClientes, setBuscaClientes] = useState('')
  const [clienteForm, setClienteForm] = useState({ nome: '', cpf: '', telefone: '', endereco: '' })
  const [clienteEditandoId, setClienteEditandoId] = useState<string | null>(null)
  const [clienteEditForm, setClienteEditForm] = useState({ nome: '', cpf: '', telefone: '', endereco: '' })
  const [edicaoSucessoTipo, setEdicaoSucessoTipo] = useState<EdicaoSucessoTipo | null>(null)
  const [confirmExcluir, setConfirmExcluir] = useState<ConfirmState>(null)
  const [salvando, setSalvando] = useState(false)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        const data = await fetchAllPages<Cliente>('/clientes')
        if (ativo) setClientes(data)
      } catch (requestError) {
        if (ativo) setErro(requestError instanceof Error ? requestError.message : 'Erro ao carregar clientes.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    void carregar()
    return () => {
      ativo = false
    }
  }, [setErro])

  const clientesFiltrados = useMemo(() => {
    const termo = normalizarBusca(buscaClientes)
    if (!termo) return clientes
    return clientes.filter(
      (cliente) =>
        correspondeBusca(cliente.nome, termo) ||
        correspondeBusca(cliente.cpf, termo) ||
        correspondeBusca(cliente.telefone, termo) ||
        correspondeBusca(cliente.endereco, termo),
    )
  }, [clientes, buscaClientes])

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
      nome: form.nome,
      cpf: unmask(form.cpf),
      telefone: unmask(form.telefone),
      endereco: form.endereco,
    }
  }

  async function cadastrarCliente(event: FormEvent) {
    event.preventDefault()
    setErro('')
    if (!isValidCpf(clienteForm.cpf)) {
      setErro('CPF inválido.')
      return
    }
    setSalvando(true)
    try {
      const novo = await apiRequest<Cliente>('/clientes', {
        method: 'POST',
        body: JSON.stringify(payloadCliente(clienteForm)),
      })
      setClientes((prev) => [...prev, novo])
      setClienteForm({ nome: '', cpf: '', telefone: '', endereco: '' })
      setMensagem('Cliente cadastrado com sucesso.')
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
    if (!isValidCpf(clienteEditForm.cpf)) {
      setErro('CPF inválido.')
      return
    }
    setSalvando(true)
    try {
      const atualizado = await apiRequest<Cliente>(`/clientes/${encodeURIComponent(clienteEditandoId)}`, {
        method: 'PUT',
        body: JSON.stringify(payloadCliente(clienteEditForm)),
      })
      setClientes((prev) => prev.map((c) => (c.id === clienteEditandoId ? atualizado : c)))
      fecharModalEdicaoCliente()
      setEdicaoSucessoTipo('cliente')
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
      setClientes((prev) => prev.filter((c) => c.id !== clienteId))
      setMensagem('Cliente excluído.')
      if (clienteEditandoId === clienteId) fecharModalEdicaoCliente()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao excluir cliente.')
    }
  }

  if (carregando) {
    return <p className="panel-empty">Carregando clientes…</p>
  }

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
            <span className="panel-badge">{clientesFiltrados.length}</span>
          </div>
          <CampoBusca
            valor={buscaClientes}
            onChange={setBuscaClientes}
            placeholder="Buscar por nome, CPF, telefone..."
            label="Buscar clientes"
          />
          {clientes.length === 0 ? (
            <p className="panel-empty">Nenhum cliente ainda. Use o formulário ao lado para cadastrar.</p>
          ) : clientesFiltrados.length === 0 ? (
            <p className="panel-empty">Nenhum cliente encontrado para esta busca.</p>
          ) : (
            <ul className="panel-data-list">
              {clientesFiltrados.map((cliente) => (
                <li key={cliente.id} className="panel-data-row panel-data-row--actions">
                  <div className="panel-data-row-body">
                    <div className="panel-data-row-main">
                      <span className="panel-data-name">{cliente.nome}</span>
                      <span className="panel-data-chip">CPF {maskCpf(cliente.cpf)}</span>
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
                    <button
                      type="button"
                      className="panel-delete-btn"
                      aria-label={`Excluir cliente ${cliente.nome}`}
                      title="Excluir cliente"
                      onClick={() => setConfirmExcluir({ id: cliente.id, nome: cliente.nome })}
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ul>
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
