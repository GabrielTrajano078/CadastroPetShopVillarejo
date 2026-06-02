import { useEffect, useState } from 'react'
import { apiRequest } from '../../api/client'
import { Modal } from '../ui/Modal'
import { Skeleton } from '../ui/Skeleton'
import type { Agendamento, Atendimento, Pet } from '../../types/models'
import { formatDateTime } from '../../utils/dates'

type PetFicha = {
  pet: Pet
  clienteNome: string
  agendamentos: Agendamento[]
  atendimentos: Atendimento[]
}

type PetFichaModalProps = {
  petId: string | null
  onClose: () => void
}

export function PetFichaModal({ petId, onClose }: PetFichaModalProps) {
  const [ficha, setFicha] = useState<PetFicha | null>(null)
  const [carregando, setCarregando] = useState(false)

  useEffect(() => {
    if (!petId) {
      setFicha(null)
      return
    }
    let ativo = true
    async function carregar() {
      setCarregando(true)
      try {
        const data = await apiRequest<PetFicha>(`/pets/${encodeURIComponent(petId!)}/ficha`)
        if (ativo) setFicha(data)
      } catch {
        if (ativo) setFicha(null)
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    void carregar()
    return () => {
      ativo = false
    }
  }, [petId])

  return (
    <Modal
      open={!!petId}
      onClose={onClose}
      title={ficha ? `Ficha — ${ficha.pet.nome}` : 'Ficha do pet'}
      lead={ficha ? `Tutor: ${ficha.clienteNome}` : 'Carregando informações…'}
      titleId="modal-pet-ficha"
    >
      {carregando && <Skeleton lines={5} />}
      {!carregando && ficha && (
        <div className="pet-ficha">
          {ficha.pet.fotoUrl && (
            <img className="pet-ficha-foto" src={ficha.pet.fotoUrl} alt="" width={96} height={96} />
          )}
          <p className="pet-ficha-meta">
            {ficha.pet.especie} · {ficha.pet.raca} · {ficha.pet.idade} anos
          </p>
          {ficha.pet.observacoesClinicas && (
            <p className="pet-ficha-obs">
              <strong>Observações clínicas:</strong> {ficha.pet.observacoesClinicas}
            </p>
          )}
          {(ficha.pet.criadoPor || ficha.pet.atualizadoPor) && (
            <p className="pet-ficha-audit">
              {ficha.pet.criadoPor && <>Cadastrado por {ficha.pet.criadoPor}</>}
              {ficha.pet.atualizadoPor && <> · Atualizado por {ficha.pet.atualizadoPor}</>}
            </p>
          )}

          <h3 className="pet-ficha-section-title">Linha do tempo</h3>
          <ul className="pet-ficha-timeline">
            {ficha.agendamentos.map((a) => (
              <li key={`ag-${a.id}`} className="pet-ficha-timeline-item">
                <span className="pet-ficha-timeline-tag">Agendamento</span>
                <span>{formatDateTime(a.dataHora)}</span>
                <span className="panel-data-chip">{a.status.replace('_', ' ')}</span>
                {a.profissional && <span>· {a.profissional}</span>}
              </li>
            ))}
            {ficha.atendimentos.map((t) => (
              <li key={`at-${t.id}`} className="pet-ficha-timeline-item">
                <span className="pet-ficha-timeline-tag pet-ficha-timeline-tag--done">Atendimento</span>
                <span>{formatDateTime(t.realizadoEm)}</span>
                {t.formaPagamento && <span>· {t.formaPagamento}</span>}
              </li>
            ))}
            {ficha.agendamentos.length === 0 && ficha.atendimentos.length === 0 && (
              <li className="pet-ficha-timeline-empty">Nenhum registro ainda.</li>
            )}
          </ul>
        </div>
      )}
    </Modal>
  )
}
