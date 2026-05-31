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
  type Pet,
} from '../types/models'

type ConfirmState = { id: string; nome: string } | null

export function PetsPage() {
  const { setMensagem, setErro } = useFlash()
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [buscaPets, setBuscaPets] = useState('')
  const [petForm, setPetForm] = useState({ nome: '', especie: '', raca: '', idade: 1, clienteId: '' })
  const [petEditandoId, setPetEditandoId] = useState<string | null>(null)
  const [petEditForm, setPetEditForm] = useState({ nome: '', especie: '', raca: '', idade: 1, clienteId: '' })
  const [edicaoSucessoTipo, setEdicaoSucessoTipo] = useState<EdicaoSucessoTipo | null>(null)
  const [confirmExcluir, setConfirmExcluir] = useState<ConfirmState>(null)
  const [salvando, setSalvando] = useState(false)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        const [clientesData, petsData] = await Promise.all([
          fetchAllPages<Cliente>('/clientes'),
          fetchAllPages<Pet>('/pets'),
        ])
        if (ativo) {
          setClientes(clientesData)
          setPets(petsData)
        }
      } catch (requestError) {
        if (ativo) setErro(requestError instanceof Error ? requestError.message : 'Erro ao carregar pets.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    void carregar()
    return () => {
      ativo = false
    }
  }, [setErro])

  function nomeCliente(clienteId: string): string {
    return clientes.find((c) => c.id === clienteId)?.nome ?? clienteId
  }

  const petsFiltrados = useMemo(() => {
    const termo = normalizarBusca(buscaPets)
    if (!termo) return pets
    return pets.filter((pet) => {
      const tutor = nomeCliente(pet.clienteId)
      return (
        correspondeBusca(pet.nome, termo) ||
        correspondeBusca(pet.especie, termo) ||
        correspondeBusca(pet.raca, termo) ||
        correspondeBusca(tutor, termo) ||
        correspondeBusca(String(pet.idade), termo)
      )
    })
  }, [pets, buscaPets, clientes])

  function fecharModalEdicaoPet() {
    setPetEditandoId(null)
    setPetEditForm({ nome: '', especie: '', raca: '', idade: 1, clienteId: '' })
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
    })
  }

  async function cadastrarPet(event: FormEvent) {
    event.preventDefault()
    setErro('')
    setSalvando(true)
    try {
      const novo = await apiRequest<Pet>('/pets', {
        method: 'POST',
        body: JSON.stringify({ ...petForm, idade: Number(petForm.idade) }),
      })
      setPets((prev) => [...prev, novo])
      setPetForm({ nome: '', especie: '', raca: '', idade: 1, clienteId: '' })
      setMensagem('Pet cadastrado com sucesso.')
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
      const atualizado = await apiRequest<Pet>(`/pets/${encodeURIComponent(petEditandoId)}`, {
        method: 'PUT',
        body: JSON.stringify({ ...petEditForm, idade: Number(petEditForm.idade) }),
      })
      setPets((prev) => prev.map((p) => (p.id === petEditandoId ? atualizado : p)))
      fecharModalEdicaoPet()
      setEdicaoSucessoTipo('pet')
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
      setPets((prev) => prev.filter((p) => p.id !== petId))
      setMensagem('Pet excluído.')
      if (petEditandoId === petId) fecharModalEdicaoPet()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao excluir pet.')
    }
  }

  if (carregando) {
    return <p className="panel-empty">Carregando pets…</p>
  }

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
          <LoadingButton loading={salvando} loadingLabel="Salvando…">
            Cadastrar pet
          </LoadingButton>
        </form>

        <div className="card panel-card">
          <div className="panel-card-toolbar">
            <h2 className="panel-card-title panel-card-title--plain">Pets cadastrados</h2>
            <span className="panel-badge">{petsFiltrados.length}</span>
          </div>
          <CampoBusca
            valor={buscaPets}
            onChange={setBuscaPets}
            placeholder="Buscar por nome, espécie, raça, tutor..."
            label="Buscar pets"
          />
          {pets.length === 0 ? (
            <p className="panel-empty">Nenhum pet cadastrado. Cadastre clientes primeiro, depois os pets.</p>
          ) : petsFiltrados.length === 0 ? (
            <p className="panel-empty">Nenhum pet encontrado para esta busca.</p>
          ) : (
            <ul className="panel-data-list">
              {petsFiltrados.map((pet) => (
                <li key={pet.id} className="panel-data-row panel-data-row--actions">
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
                    <button
                      type="button"
                      className="panel-edit-btn"
                      aria-label={`Editar pet ${pet.nome}`}
                      title="Editar pet"
                      onClick={() => iniciarEdicaoPet(pet)}
                    >
                      <IconeEditar />
                    </button>
                    <button
                      type="button"
                      className="panel-delete-btn"
                      aria-label={`Excluir pet ${pet.nome}`}
                      title="Excluir pet"
                      onClick={() => setConfirmExcluir({ id: pet.id, nome: pet.nome })}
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
