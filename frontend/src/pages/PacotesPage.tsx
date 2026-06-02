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
import { isAdmin, useAuth } from '../context/AuthContext'
import { useFlash } from '../context/FlashContext'
import { useRefresh } from '../context/RefreshContext'
import { useDebouncedValue, usePagedResource } from '../hooks/usePagedResource'
import { type Pacote, type Servico } from '../types/models'
import { validatePreco, validateRequired } from '../utils/validation'

type ConfirmState = { id: string; nome: string } | null

export function PacotesPage() {
  const { role } = useAuth()
  const { setMensagem, setErro } = useFlash()
  const { version, refreshAll } = useRefresh()
  const [busca, setBusca] = useState('')
  const buscaDebounced = useDebouncedValue(busca)
  const { items: servicos } = usePagedResource<Servico>('/servicos', 200, [version])
  const {
    items: pacotes,
    page,
    setPage,
    totalPages,
    totalElements,
    carregando,
    recarregar,
  } = usePagedResource<Pacote>('/pacotes', 10, [version, buscaDebounced], buscaDebounced)
  const [form, setForm] = useState({ nome: '', descricao: '', preco: 0, servicoIds: [] as string[] })
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ nome: '', descricao: '', preco: 0, servicoIds: [] as string[] })
  const [confirmExcluir, setConfirmExcluir] = useState<ConfirmState>(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    void recarregar()
  }, [version, recarregar])

  function toggleServico(ids: string[], servicoId: string): string[] {
    return ids.includes(servicoId) ? ids.filter((id) => id !== servicoId) : [...ids, servicoId]
  }

  function nomeServico(id: string): string {
    return servicos.find((s) => s.id === id)?.nome ?? id
  }

  async function cadastrar(event: FormEvent) {
    event.preventDefault()
    setErro('')
    const required = validateRequired({ nome: form.nome }, { nome: 'Nome' })
    if (required) {
      setErro(required)
      return
    }
    if (form.servicoIds.length === 0) {
      setErro('Selecione ao menos um serviço.')
      return
    }
    const precoErro = validatePreco(form.preco)
    if (precoErro) {
      setErro(precoErro)
      return
    }
    setSalvando(true)
    try {
      await apiRequest('/pacotes', {
        method: 'POST',
        body: JSON.stringify({
          nome: form.nome.trim(),
          descricao: form.descricao.trim() || undefined,
          preco: Number(form.preco),
          servicoIds: form.servicoIds,
        }),
      })
      setForm({ nome: '', descricao: '', preco: 0, servicoIds: [] })
      setMensagem('Pacote cadastrado com sucesso.')
      refreshAll()
      void recarregar()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao cadastrar pacote.')
    } finally {
      setSalvando(false)
    }
  }

  async function salvarEdicao(event: FormEvent) {
    event.preventDefault()
    if (!editandoId) return
    setErro('')
    if (editForm.servicoIds.length === 0) {
      setErro('Selecione ao menos um serviço.')
      return
    }
    setSalvando(true)
    try {
      await apiRequest(`/pacotes/${encodeURIComponent(editandoId)}`, {
        method: 'PUT',
        body: JSON.stringify({
          nome: editForm.nome.trim(),
          descricao: editForm.descricao.trim() || undefined,
          preco: Number(editForm.preco),
          servicoIds: editForm.servicoIds,
        }),
      })
      setEditandoId(null)
      setMensagem('Pacote atualizado.')
      refreshAll()
      void recarregar()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao atualizar pacote.')
    } finally {
      setSalvando(false)
    }
  }

  async function excluirConfirmado() {
    if (!confirmExcluir) return
    const id = confirmExcluir.id
    setConfirmExcluir(null)
    try {
      await apiRequest(`/pacotes/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setMensagem('Pacote excluído.')
      refreshAll()
      void recarregar()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao excluir pacote.')
    }
  }

  if (carregando && pacotes.length === 0) {
    return <Skeleton lines={5} />
  }

  const podeExcluir = isAdmin(role)

  return (
    <>
      <section className="content-grid">
        <form className="card panel-card panel-card--form form-grid" onSubmit={cadastrar}>
          <h2 className="panel-card-title">Novo pacote</h2>
          <p className="panel-card-lead">Combine serviços com preço promocional.</p>
          <label className="panel-field-label">
            Nome
            <input
              className="panel-input"
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
              required
            />
          </label>
          <label className="panel-field-label">
            Descrição
            <input
              className="panel-input"
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            />
          </label>
          <label className="panel-field-label">
            Preço do pacote (R$)
            <input
              className="panel-input"
              type="number"
              min={0.01}
              step={0.01}
              value={form.preco || ''}
              onChange={(e) => setForm({ ...form, preco: Number(e.target.value) })}
              required
            />
          </label>
          <fieldset className="panel-fieldset">
            <legend className="panel-field-label">Serviços incluídos</legend>
            <div className="checkbox-grid">
              {servicos.map((servico) => (
                <label key={servico.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={form.servicoIds.includes(servico.id)}
                    onChange={() =>
                      setForm({ ...form, servicoIds: toggleServico(form.servicoIds, servico.id) })
                    }
                  />
                  {servico.nome} — R$ {servico.preco.toFixed(2)}
                </label>
              ))}
            </div>
          </fieldset>
          <LoadingButton loading={salvando} loadingLabel="Salvando…">
            Cadastrar pacote
          </LoadingButton>
        </form>

        <div className="card panel-card">
          <div className="panel-card-toolbar">
            <h2 className="panel-card-title panel-card-title--plain">Pacotes</h2>
            <span className="panel-badge">{totalElements}</span>
          </div>
          <CampoBusca valor={busca} onChange={setBusca} placeholder="Buscar pacotes..." label="Buscar pacotes" />
          {pacotes.length === 0 ? (
            <EmptyState title="Nenhum pacote" description="Cadastre combos promocionais no formulário." />
          ) : (
            <PaginatedList
              items={pacotes}
              page={page}
              onPageChange={setPage}
              totalPages={totalPages}
              totalElements={totalElements}
              serverSide
              renderItem={(pacote) => (
                <li key={pacote.id} className="panel-data-row panel-data-row--actions">
                  <div className="panel-data-row-body">
                    <div className="panel-data-row-main">
                      <span className="panel-data-name">{pacote.nome}</span>
                      <span className="panel-data-chip">R$ {pacote.preco.toFixed(2)}</span>
                    </div>
                    <div className="panel-data-meta">
                      {pacote.servicoIds.map(nomeServico).join(' · ')}
                    </div>
                  </div>
                  <div className="panel-row-actions">
                    <button
                      type="button"
                      className="panel-edit-btn"
                      aria-label={`Editar ${pacote.nome}`}
                      onClick={() => {
                        setEditandoId(pacote.id)
                        setEditForm({
                          nome: pacote.nome,
                          descricao: pacote.descricao ?? '',
                          preco: pacote.preco,
                          servicoIds: [...pacote.servicoIds],
                        })
                      }}
                    >
                      <IconeEditar />
                    </button>
                    {podeExcluir && (
                      <button
                        type="button"
                        className="panel-delete-btn"
                        aria-label={`Excluir ${pacote.nome}`}
                        onClick={() => setConfirmExcluir({ id: pacote.id, nome: pacote.nome })}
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
        open={!!editandoId}
        onClose={() => setEditandoId(null)}
        title="Editar pacote"
        lead="Atualize serviços e preço promocional."
        titleId="modal-editar-pacote"
      >
        <form className="panel-modal-form form-grid" onSubmit={salvarEdicao}>
          <label className="panel-field-label">
            Nome
            <input
              className="panel-input"
              value={editForm.nome}
              onChange={(e) => setEditForm({ ...editForm, nome: e.target.value })}
              required
            />
          </label>
          <label className="panel-field-label">
            Preço (R$)
            <input
              className="panel-input"
              type="number"
              min={0.01}
              step={0.01}
              value={editForm.preco || ''}
              onChange={(e) => setEditForm({ ...editForm, preco: Number(e.target.value) })}
              required
            />
          </label>
          <fieldset className="panel-fieldset">
            <legend className="panel-field-label">Serviços</legend>
            <div className="checkbox-grid">
              {servicos.map((servico) => (
                <label key={servico.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={editForm.servicoIds.includes(servico.id)}
                    onChange={() =>
                      setEditForm({
                        ...editForm,
                        servicoIds: toggleServico(editForm.servicoIds, servico.id),
                      })
                    }
                  />
                  {servico.nome}
                </label>
              ))}
            </div>
          </fieldset>
          <LoadingButton loading={salvando} loadingLabel="Salvando…">
            Salvar
          </LoadingButton>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmExcluir}
        title="Excluir pacote"
        message={confirmExcluir ? `Excluir ${confirmExcluir.nome}?` : ''}
        confirmLabel="Excluir"
        onConfirm={() => void excluirConfirmado()}
        onCancel={() => setConfirmExcluir(null)}
        destructive
      />
    </>
  )
}
