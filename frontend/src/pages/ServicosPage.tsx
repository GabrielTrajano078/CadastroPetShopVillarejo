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
import { EDICAO_SUCESSO_MENSAGEM, type EdicaoSucessoTipo, type Servico } from '../types/models'
import { validatePreco, validateRequired } from '../utils/validation'

type ConfirmState = { id: string; nome: string } | null

export function ServicosPage() {
  const { role } = useAuth()
  const { setMensagem, setErro } = useFlash()
  const { version, refreshAll } = useRefresh()
  const [buscaServicos, setBuscaServicos] = useState('')
  const buscaDebounced = useDebouncedValue(buscaServicos)
  const {
    items: servicos,
    page,
    setPage,
    totalPages,
    totalElements,
    carregando,
    recarregar,
  } = usePagedResource<Servico>('/servicos', 10, [version, buscaDebounced], buscaDebounced)
  const [servicoForm, setServicoForm] = useState({ nome: '', descricao: '', preco: 0 })
  const [servicoEditandoId, setServicoEditandoId] = useState<string | null>(null)
  const [servicoEditForm, setServicoEditForm] = useState({ nome: '', descricao: '', preco: 0 })
  const [edicaoSucessoTipo, setEdicaoSucessoTipo] = useState<EdicaoSucessoTipo | null>(null)
  const [confirmExcluir, setConfirmExcluir] = useState<ConfirmState>(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    void recarregar()
  }, [version, recarregar])

  function fecharModalEdicaoServico() {
    setServicoEditandoId(null)
    setServicoEditForm({ nome: '', descricao: '', preco: 0 })
  }

  function iniciarEdicaoServico(servico: Servico) {
    setErro('')
    setMensagem('')
    setServicoEditandoId(servico.id)
    setServicoEditForm({
      nome: servico.nome,
      descricao: servico.descricao ?? '',
      preco: servico.preco,
    })
  }

  async function cadastrarServico(event: FormEvent) {
    event.preventDefault()
    setErro('')
    const required = validateRequired({ nome: servicoForm.nome }, { nome: 'Nome' })
    if (required) {
      setErro(required)
      return
    }
    const precoErro = validatePreco(servicoForm.preco)
    if (precoErro) {
      setErro(precoErro)
      return
    }
    setSalvando(true)
    try {
      const payload = {
        nome: servicoForm.nome.trim(),
        descricao: servicoForm.descricao.trim() || undefined,
        preco: Number(servicoForm.preco),
      }
      await apiRequest<Servico>('/servicos', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      setServicoForm({ nome: '', descricao: '', preco: 0 })
      setMensagem('Serviço cadastrado com sucesso.')
      refreshAll()
      void recarregar()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao cadastrar serviço.')
    } finally {
      setSalvando(false)
    }
  }

  async function salvarEdicaoServico(event: FormEvent) {
    event.preventDefault()
    if (!servicoEditandoId) return
    setErro('')
    setSalvando(true)
    try {
      const payload = {
        nome: servicoEditForm.nome,
        descricao: servicoEditForm.descricao.trim() || undefined,
        preco: Number(servicoEditForm.preco),
      }
      await apiRequest<Servico>(`/servicos/${encodeURIComponent(servicoEditandoId)}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
      fecharModalEdicaoServico()
      setEdicaoSucessoTipo('servico')
      refreshAll()
      void recarregar()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao atualizar serviço.')
    } finally {
      setSalvando(false)
    }
  }

  async function excluirServicoConfirmado() {
    if (!confirmExcluir) return
    const servicoId = confirmExcluir.id
    setConfirmExcluir(null)
    setErro('')
    try {
      await apiRequest(`/servicos/${encodeURIComponent(servicoId)}`, { method: 'DELETE' })
      setMensagem('Serviço excluído.')
      refreshAll()
      void recarregar()
      if (servicoEditandoId === servicoId) fecharModalEdicaoServico()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao excluir serviço.')
    }
  }

  if (carregando && servicos.length === 0) {
    return <Skeleton lines={5} />
  }

  const podeExcluir = isAdmin(role)

  return (
    <>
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
            Descrição <span className="panel-optional">(opcional)</span>
            <input
              className="panel-input"
              value={servicoForm.descricao}
              onChange={(event) => setServicoForm({ ...servicoForm, descricao: event.target.value })}
              placeholder="Ex.: banho completo com shampoo neutro"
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
              onChange={(event) => setServicoForm({ ...servicoForm, preco: Number(event.target.value) })}
              required
            />
          </label>
          <LoadingButton loading={salvando} loadingLabel="Salvando…">
            Cadastrar serviço
          </LoadingButton>
        </form>

        <div className="card panel-card">
          <div className="panel-card-toolbar">
            <h2 className="panel-card-title panel-card-title--plain">Serviços cadastrados</h2>
            <span className="panel-badge">{totalElements}</span>
          </div>
          <CampoBusca
            valor={buscaServicos}
            onChange={setBuscaServicos}
            placeholder="Buscar por nome, descrição ou preço..."
            label="Buscar serviços"
          />
          {servicos.length === 0 ? (
            <EmptyState
              title={buscaDebounced ? 'Nenhum resultado' : 'Nenhum serviço'}
              description="Cadastre banho, tosa ou outros itens da sua lista."
            />
          ) : (
            <PaginatedList
              items={servicos}
              page={page}
              onPageChange={setPage}
              totalPages={totalPages}
              totalElements={totalElements}
              serverSide
              renderItem={(servico) => (
                <li key={servico.id} className="panel-data-row panel-data-row--actions">
                  <div className="panel-data-row-body">
                    <div className="panel-data-row-main">
                      <span className="panel-data-name">{servico.nome}</span>
                      <span className="panel-data-chip panel-data-chip--sky">
                        R$ {servico.preco.toFixed(2)}
                      </span>
                    </div>
                    <div className="panel-data-meta">{servico.descricao?.trim() || 'Sem descrição'}</div>
                  </div>
                  <div className="panel-row-actions">
                    <button
                      type="button"
                      className="panel-edit-btn"
                      aria-label={`Editar serviço ${servico.nome}`}
                      title="Editar serviço"
                      onClick={() => iniciarEdicaoServico(servico)}
                    >
                      <IconeEditar />
                    </button>
                    {podeExcluir && (
                      <button
                        type="button"
                        className="panel-delete-btn"
                        aria-label={`Excluir serviço ${servico.nome}`}
                        title="Excluir serviço"
                        onClick={() => setConfirmExcluir({ id: servico.id, nome: servico.nome })}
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
        open={!!servicoEditandoId}
        onClose={fecharModalEdicaoServico}
        title="Editar serviço"
        lead="Altere nome, descrição ou preço e salve as mudanças."
        titleId="modal-editar-servico-title"
      >
        <form className="panel-modal-form form-grid" onSubmit={salvarEdicaoServico}>
          <label className="panel-field-label">
            Nome
            <input
              className="panel-input"
              value={servicoEditForm.nome}
              onChange={(event) => setServicoEditForm({ ...servicoEditForm, nome: event.target.value })}
              required
              autoFocus
            />
          </label>
          <label className="panel-field-label">
            Descrição <span className="panel-optional">(opcional)</span>
            <input
              className="panel-input"
              value={servicoEditForm.descricao}
              onChange={(event) => setServicoEditForm({ ...servicoEditForm, descricao: event.target.value })}
              placeholder="Ex.: banho completo com shampoo neutro"
            />
          </label>
          <label className="panel-field-label">
            Preço (R$)
            <input
              className="panel-input"
              type="number"
              min={0}
              step="0.01"
              value={servicoEditForm.preco}
              onChange={(event) =>
                setServicoEditForm({ ...servicoEditForm, preco: Number(event.target.value) })
              }
              required
            />
          </label>
          <div className="panel-form-actions">
            <LoadingButton loading={salvando} loadingLabel="Salvando…">
              Salvar alterações
            </LoadingButton>
            <button className="panel-cancel-btn" type="button" onClick={fecharModalEdicaoServico}>
              Cancelar
            </button>
          </div>
        </form>
      </Modal>

      <SuccessDialog
        open={edicaoSucessoTipo === 'servico'}
        message={EDICAO_SUCESSO_MENSAGEM.servico}
        onClose={() => setEdicaoSucessoTipo(null)}
      />

      <ConfirmDialog
        open={!!confirmExcluir}
        title="Excluir serviço"
        message={
          confirmExcluir
            ? `Excluir ${confirmExcluir.nome}? Agendamentos e atendimentos vinculados a este serviço também serão removidos.`
            : ''
        }
        confirmLabel="Excluir"
        onConfirm={() => void excluirServicoConfirmado()}
        onCancel={() => setConfirmExcluir(null)}
        destructive
      />
    </>
  )
}
