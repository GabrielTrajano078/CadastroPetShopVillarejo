import { useState } from 'react'
import type { FormEvent } from 'react'
import { apiRequest } from '../../api/client'
import { LoadingButton } from '../ui/LoadingButton'
import { Modal } from '../ui/Modal'
import type { Cliente, Pet } from '../../types/models'
import {
  enderecoFormVazio,
  formatEnderecoCompleto,
  type EnderecoForm,
} from '../../utils/cep'
import { isValidCpf, maskCpf, maskTelefone, unmask } from '../../utils/masks'
import { EnderecoFields } from './EnderecoFields'

type ClienteWizardModalProps = {
  open: boolean
  onClose: () => void
  onSuccess: (cliente: Cliente, pet: Pet) => void
}

export function ClienteWizardModal({ open, onClose, onSuccess }: ClienteWizardModalProps) {
  const [passo, setPasso] = useState(1)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [clienteForm, setClienteForm] = useState({ nome: '', cpf: '', telefone: '' })
  const [enderecoForm, setEnderecoForm] = useState<EnderecoForm>(enderecoFormVazio())
  const [petForm, setPetForm] = useState({
    nome: '',
    especie: 'Cachorro',
    raca: '',
    idade: 1,
    observacoesClinicas: '',
  })

  function fechar() {
    setPasso(1)
    setErro('')
    setClienteForm({ nome: '', cpf: '', telefone: '' })
    setEnderecoForm(enderecoFormVazio())
    onClose()
  }

  function validarPassoCliente(): boolean {
    if (!clienteForm.nome.trim() || !clienteForm.cpf || !clienteForm.telefone) {
      setErro('Preencha nome, CPF e telefone.')
      return false
    }
    if (!isValidCpf(clienteForm.cpf)) {
      setErro('CPF inválido.')
      return false
    }
    if (!enderecoForm.logradouro.trim()) {
      setErro('Informe o logradouro.')
      return false
    }
    return true
  }

  async function finalizar(event: FormEvent) {
    event.preventDefault()
    setErro('')
    if (!isValidCpf(clienteForm.cpf)) {
      setErro('CPF inválido.')
      return
    }
    setSalvando(true)
    try {
      const cepDigits = unmask(enderecoForm.cep)
      const cliente = await apiRequest<Cliente>('/clientes', {
        method: 'POST',
        body: JSON.stringify({
          nome: clienteForm.nome.trim(),
          cpf: unmask(clienteForm.cpf),
          telefone: unmask(clienteForm.telefone),
          cep: cepDigits.length === 8 ? cepDigits : undefined,
          endereco: formatEnderecoCompleto(enderecoForm),
        }),
      })
      const pet = await apiRequest<Pet>('/pets', {
        method: 'POST',
        body: JSON.stringify({
          ...petForm,
          clienteId: cliente.id,
        }),
      })
      onSuccess(cliente, pet)
      fechar()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao cadastrar.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={fechar}
      title="Cadastro rápido"
      lead={`Passo ${passo} de 2 — cliente e primeiro pet`}
      titleId="modal-wizard-cliente"
      formLayout
    >
      {erro && <p className="panel-flash panel-flash--error">{erro}</p>}
      {passo === 1 ? (
        <form
          className="panel-modal-form form-grid"
          onSubmit={(e) => {
            e.preventDefault()
            setErro('')
            if (validarPassoCliente()) setPasso(2)
          }}
        >
          <label className="panel-field-label">
            Nome do tutor
            <input
              className="panel-input"
              value={clienteForm.nome}
              onChange={(e) => setClienteForm({ ...clienteForm, nome: e.target.value })}
              required
            />
          </label>
          <label className="panel-field-label">
            CPF
            <input
              className="panel-input"
              value={clienteForm.cpf}
              onChange={(e) => setClienteForm({ ...clienteForm, cpf: maskCpf(e.target.value) })}
              required
            />
          </label>
          <label className="panel-field-label">
            Telefone
            <input
              className="panel-input"
              value={clienteForm.telefone}
              onChange={(e) =>
                setClienteForm({ ...clienteForm, telefone: maskTelefone(e.target.value) })
              }
              required
            />
          </label>
          <EnderecoFields value={enderecoForm} onChange={setEnderecoForm} onErro={setErro} />
          <LoadingButton type="submit" loading={false} loadingLabel="">
            Próximo: cadastrar pet
          </LoadingButton>
        </form>
      ) : (
        <form className="panel-modal-form form-grid" onSubmit={finalizar}>
          <label className="panel-field-label">
            Nome do pet
            <input
              className="panel-input"
              value={petForm.nome}
              onChange={(e) => setPetForm({ ...petForm, nome: e.target.value })}
              required
            />
          </label>
          <label className="panel-field-label">
            Espécie
            <input
              className="panel-input"
              value={petForm.especie}
              onChange={(e) => setPetForm({ ...petForm, especie: e.target.value })}
              required
            />
          </label>
          <label className="panel-field-label">
            Raça
            <input
              className="panel-input"
              value={petForm.raca}
              onChange={(e) => setPetForm({ ...petForm, raca: e.target.value })}
              required
            />
          </label>
          <label className="panel-field-label">
            Observações clínicas
            <textarea
              className="panel-input panel-input--textarea"
              rows={2}
              value={petForm.observacoesClinicas}
              onChange={(e) => setPetForm({ ...petForm, observacoesClinicas: e.target.value })}
            />
          </label>
          <div className="panel-form-actions">
            <button type="button" className="panel-cancel-btn" onClick={() => setPasso(1)}>
              Voltar
            </button>
            <LoadingButton loading={salvando} loadingLabel="Salvando…">
              Concluir cadastro
            </LoadingButton>
          </div>
        </form>
      )}
    </Modal>
  )
}
