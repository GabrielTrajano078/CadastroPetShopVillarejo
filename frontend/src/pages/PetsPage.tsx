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
  type Pet,
} from '../types/models'

type ConfirmState = { id: string; nome: string } | null

type PetsPageProps = {
  onAbrirFicha?: (petId: string) => void
}

export function PetsPage({ onAbrirFicha }: PetsPageProps) {
  const { role } = useAuth()
  const { setMensagem, setErro } = useFlash()
  const { version, refreshAll } = useRefresh()
  const { items: clientes } = usePagedResource<Cliente>('/clientes', 200, [version])
  const [buscaPets, setBuscaPets] = useState('')
  const buscaDebounced = useDebouncedValue(buscaPets)
  const {
    items: pets,
    page,
    setPage,
    totalPages,
    totalElements,
    carregando,
    recarregar,
  } = usePagedResource<Pet>('/pets', 10, [version, buscaDebounced], buscaDebounced)
  const [petForm, setPetForm] = useState({
    nome: '',
    especie: '',
    raca: '',
    idade: 1,
    clienteId: '',
    fotoUrl: '',
  })
  const [petEditandoId, setPetEditandoId] = useState<string | null>(null)
  const [petEditForm, setPetEditForm] = useState({
    nome: '',
    especie: '',
    raca: '',
    idade: 1,
    clienteId: '',
    fotoUrl: '',
  })
  const [edicaoSucessoTipo, setEdicaoSucessoTipo] = useState<EdicaoSucessoTipo | null>(null)
  const [confirmExcluir, setConfirmExcluir] = useState<ConfirmState>(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    void recarregar()
  }, [version, recarregar])

  function nomeCliente(clienteId: string): string {
    return clientes.find((c) => c.id === clienteId)?.nome ?? clienteId
  }

  function fecharModalEdicaoPet() {
    setPetEditandoId(null)
    setPetEditForm({ nome: '', especie: '', raca: '', idade: 1, clienteId: '', fotoUrl: '' })
  }

  function iniciarEdicaoPet(pet: Pet) {
    setErro('')
    setMensagem('')
    setPetEditandoId(pet.id)
    setPetEditForm({
      nome: pet.nome,
      especie: pet.especie,
      raca: pet.raca,
      idade: pet.idade,
      clienteId: pet.clienteId,
      fotoUrl: pet.fotoUrl ?? '',
    })
  }

  async function cadastrarPet(event: FormEvent) {
    event.preventDefault()
    setErro('')
    setSalvando(true)
    try {
      await apiRequest<Pet>('/pets', {
        method: 'POST',
        body: JSON.stringify({ ...petForm, idade: Number(petForm.idade) }),
      })
      setPetForm({ nome: '', especie: '', raca: '', idade: 1, clienteId: '', fotoUrl: '' })
      setMensagem('Pet cadastrado com sucesso.')
      refreshAll()
      void recarregar()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao cadastrar pet.')
    } finally {
      setSalvando(false)
    }
  }

  async function salvarEdicaoPet(event: FormEvent) {
    event.preventDefault()
    if (!petEditandoId) return
    setErro('')
    setSalvando(true)
    try {
      await apiRequest<Pet>(`/pets/${encodeURIComponent(petEditandoId)}`, {
        method: 'PUT',
        body: JSON.stringify({ ...petEditForm, idade: Number(petEditForm.idade) }),
      })
      fecharModalEdicaoPet()
      setEdicaoSucessoTipo('pet')
      refreshAll()
      void recarregar()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao atualizar pet.')
    } finally {
      setSalvando(false)
    }
  }

  async function excluirPetConfirmado() {
    if (!confirmExcluir) return
    const petId = confirmExcluir.id
    setConfirmExcluir(null)
    setErro('')
    try {
      await apiRequest(`/pets/${encodeURIComponent(petId)}`, { method: 'DELETE' })
      setMensagem('Pet excluído.')
      refreshAll()
      void recarregar()
      if (petEditandoId === petId) fecharModalEdicaoPet()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao excluir pet.')
    }
  }

  if (carregando && pets.length === 0) {
    return <Skeleton lines={5} />
  }

  const podeExcluir = isAdmin(role)

  return (
    <>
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
              onChange={(event) => setPetForm({ ...petForm, idade: Number(event.target.value) })}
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
          <label className="panel-field-label">
            URL da foto (opcional)
            <input
              className="panel-input"
              type="url"
              placeholder="https://..."
              value={petForm.fotoUrl}
              onChange={(event) => setPetForm({ ...petForm, fotoUrl: event.target.value })}
            />
          </label>
          <LoadingButton loading={salvando} loadingLabel="Salvando…">
            Cadastrar pet
          </LoadingButton>
        </form>

        <div className="card panel-card">
          <div className="panel-card-toolbar">
            <h2 className="panel-card-title panel-card-title--plain">Pets cadastrados</h2>
            <span className="panel-badge">{totalElements}</span>
          </div>
          <CampoBusca
            valor={buscaPets}
            onChange={setBuscaPets}
            placeholder="Buscar por nome, espécie, raça, tutor..."
            label="Buscar pets"
          />
          {pets.length === 0 ? (
            <EmptyState
              title={buscaDebounced ? 'Nenhum resultado' : 'Nenhum pet cadastrado'}
              description="Cadastre clientes primeiro, depois os pets."
            />
          ) : (
            <PaginatedList
              items={pets}
              page={page}
              onPageChange={setPage}
              totalPages={totalPages}
              totalElements={totalElements}
              serverSide
              renderItem={(pet) => (
                <li key={pet.id} className="panel-data-row panel-data-row--actions">
                  {pet.fotoUrl && (
                    <img className="pet-avatar" src={pet.fotoUrl} alt="" width={44} height={44} />
                  )}
                  <div className="panel-data-row-body">
                    <div className="panel-data-row-main">
                      <span className="panel-data-name">{pet.nome}</span>
                      <span className="panel-data-chip">
                        {pet.especie} · {pet.raca}
                      </span>
                    </div>
                    <div className="panel-data-meta">
                      {pet.idade} anos · tutor {nomeCliente(pet.clienteId)}
                    </div>
                  </div>
                  <div className="panel-row-actions">
                    {onAbrirFicha && (
                      <button
                        type="button"
                        className="panel-cancel-btn panel-row-btn-mini"
                        onClick={() => onAbrirFicha(pet.id)}
                      >
                        Ficha
                      </button>
                    )}
                    <button
                      type="button"
                      className="panel-edit-btn"
                      aria-label={`Editar pet ${pet.nome}`}
                      title="Editar pet"
                      onClick={() => iniciarEdicaoPet(pet)}
                    >
                      <IconeEditar />
                    </button>
                    {podeExcluir && (
                      <button
                        type="button"
                        className="panel-delete-btn"
                        aria-label={`Excluir pet ${pet.nome}`}
                        title="Excluir pet"
                        onClick={() => setConfirmExcluir({ id: pet.id, nome: pet.nome })}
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
        open={!!petEditandoId}
        onClose={fecharModalEdicaoPet}
        title="Editar pet"
        lead="Altere os dados do animal e salve as mudanças."
        titleId="modal-editar-pet-title"
      >
        <form className="panel-modal-form form-grid" onSubmit={salvarEdicaoPet}>
          <label className="panel-field-label">
            Nome
            <input
              className="panel-input"
              value={petEditForm.nome}
              onChange={(event) => setPetEditForm({ ...petEditForm, nome: event.target.value })}
              required
              autoFocus
            />
          </label>
          <label className="panel-field-label">
            Espécie
            <input
              className="panel-input"
              value={petEditForm.especie}
              onChange={(event) => setPetEditForm({ ...petEditForm, especie: event.target.value })}
              required
            />
          </label>
          <label className="panel-field-label">
            Raça
            <input
              className="panel-input"
              value={petEditForm.raca}
              onChange={(event) => setPetEditForm({ ...petEditForm, raca: event.target.value })}
              required
            />
          </label>
          <label className="panel-field-label">
            Idade (anos)
            <input
              className="panel-input"
              type="number"
              min={0}
              value={petEditForm.idade}
              onChange={(event) => setPetEditForm({ ...petEditForm, idade: Number(event.target.value) })}
              required
            />
          </label>
          <label className="panel-field-label">
            Cliente responsável
            <select
              className="panel-input"
              value={petEditForm.clienteId}
              onChange={(event) => setPetEditForm({ ...petEditForm, clienteId: event.target.value })}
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
          <label className="panel-field-label">
            URL da foto (opcional)
            <input
              className="panel-input"
              type="url"
              value={petEditForm.fotoUrl}
              onChange={(event) => setPetEditForm({ ...petEditForm, fotoUrl: event.target.value })}
            />
          </label>
          <div className="panel-form-actions">
            <LoadingButton loading={salvando} loadingLabel="Salvando…">
              Salvar alterações
            </LoadingButton>
            <button className="panel-cancel-btn" type="button" onClick={fecharModalEdicaoPet}>
              Cancelar
            </button>
          </div>
        </form>
      </Modal>

      <SuccessDialog
        open={edicaoSucessoTipo === 'pet'}
        message={EDICAO_SUCESSO_MENSAGEM.pet}
        onClose={() => setEdicaoSucessoTipo(null)}
      />

      <ConfirmDialog
        open={!!confirmExcluir}
        title="Excluir pet"
        message={
          confirmExcluir
            ? `Excluir ${confirmExcluir.nome}? Agendamentos e histórico vinculados a este pet também serão removidos.`
            : ''
        }
        confirmLabel="Excluir"
        onConfirm={() => void excluirPetConfirmado()}
        onCancel={() => setConfirmExcluir(null)}
        destructive
      />
    </>
  )
}
