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
  type EdicaoSucessoTipo,
  type Servico,
} from '../types/models'

type ConfirmState = { id: string; nome: string } | null

export function ServicosPage() {
  const { setMensagem, setErro } = useFlash()
  const [servicos, setServicos] = useState<Servico[]>([])
  const [buscaServicos, setBuscaServicos] = useState('')
  const [servicoForm, setServicoForm] = useState({ nome: '', descricao: '', preco: 0 })
  const [servicoEditandoId, setServicoEditandoId] = useState<string | null>(null)
  const [servicoEditForm, setServicoEditForm] = useState({ nome: '', descricao: '', preco: 0 })
  const [edicaoSucessoTipo, setEdicaoSucessoTipo] = useState<EdicaoSucessoTipo | null>(null)
  const [confirmExcluir, setConfirmExcluir] = useState<ConfirmState>(null)
  const [salvando, setSalvando] = useState(false)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        const data = await fetchAllPages<Servico>('/servicos')
        if (ativo) setServicos(data)
      } catch (requestError) {
        if (ativo) setErro(requestError instanceof Error ? requestError.message : 'Erro ao carregar serviços.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    void carregar()
    return () => {
      ativo = false
    }
  }, [setErro])

  const servicosFiltrados = useMemo(() => {
    const termo = normalizarBusca(buscaServicos)
    if (!termo) return servicos
    return servicos.filter(
      (servico) =>
        correspondeBusca(servico.nome, termo) ||
        correspondeBusca(servico.descricao ?? '', termo) ||
        correspondeBusca(servico.preco.toFixed(2), termo),
    )
  }, [servicos, buscaServicos])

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
    setSalvando(true)
    try {
      const payload = {
        nome: servicoForm.nome,
        descricao: servicoForm.descricao.trim() || undefined,
        preco: Number(servicoForm.preco),
      }
      const novo = await apiRequest<Servico>('/servicos', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      setServicos((prev) => [...prev, novo])
      setServicoForm({ nome: '', descricao: '', preco: 0 })
      setMensagem('Serviço cadastrado com sucesso.')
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
      const atualizado = await apiRequest<Servico>(`/servicos/${encodeURIComponent(servicoEditandoId)}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
      setServicos((prev) => prev.map((s) => (s.id === servicoEditandoId ? atualizado : s)))
      fecharModalEdicaoServico()
      setEdicaoSucessoTipo('servico')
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
      setServicos((prev) => prev.filter((s) => s.id !== servicoId))
      setMensagem('Serviço excluído.')
      if (servicoEditandoId === servicoId) fecharModalEdicaoServico()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao excluir serviço.')
    }
  }

  if (carregando) {
    return <p className="panel-empty">Carregando serviços…</p>
  }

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
            <span className="panel-badge">{servicosFiltrados.length}</span>
          </div>
          <CampoBusca
            valor={buscaServicos}
            onChange={setBuscaServicos}
            placeholder="Buscar por nome, descrição ou preço..."
            label="Buscar serviços"
          />
          {servicos.length === 0 ? (
            <p className="panel-empty">Nenhum serviço. Cadastre banho, tosa ou outros itens da sua lista.</p>
          ) : servicosFiltrados.length === 0 ? (
            <p className="panel-empty">Nenhum serviço encontrado para esta busca.</p>
          ) : (
            <ul className="panel-data-list">
              {servicosFiltrados.map((servico) => (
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
                    <button
                      type="button"
                      className="panel-delete-btn"
                      aria-label={`Excluir serviço ${servico.nome}`}
                      title="Excluir serviço"
                      onClick={() => setConfirmExcluir({ id: servico.id, nome: servico.nome })}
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
