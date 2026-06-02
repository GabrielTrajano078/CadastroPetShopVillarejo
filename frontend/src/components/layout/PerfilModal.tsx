import { useState } from 'react'
import type { FormEvent } from 'react'
import { apiRequest } from '../../api/client'
import { LoadingButton } from '../ui/LoadingButton'
import { Modal } from '../ui/Modal'
import { roleLabel, useAuth } from '../../context/AuthContext'
import { useFlash } from '../../context/FlashContext'

type PerfilModalProps = {
  open: boolean
  onClose: () => void
}

export function PerfilModal({ open, onClose }: PerfilModalProps) {
  const { username, role } = useAuth()
  const { setMensagem, setErro } = useFlash()
  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function alterarSenha(event: FormEvent) {
    event.preventDefault()
    setSalvando(true)
    try {
      await apiRequest('/auth/senha', {
        method: 'PATCH',
        body: JSON.stringify({ senhaAtual, novaSenha }),
      })
      setMensagem('Senha alterada com sucesso.')
      setSenhaAtual('')
      setNovaSenha('')
      onClose()
    } catch (requestError) {
      setErro(requestError instanceof Error ? requestError.message : 'Erro ao alterar senha.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Meu perfil" lead="Dados da sessão e segurança." titleId="modal-perfil">
      <p className="perfil-info">
        <strong>{username}</strong> · {roleLabel(role)}
      </p>
      <form className="panel-modal-form form-grid" onSubmit={alterarSenha}>
        <h3 className="panel-card-title panel-card-title--plain">Alterar senha</h3>
        <label className="panel-field-label">
          Senha atual
          <input
            className="panel-input"
            type="password"
            value={senhaAtual}
            onChange={(e) => setSenhaAtual(e.target.value)}
            required
          />
        </label>
        <label className="panel-field-label">
          Nova senha
          <input
            className="panel-input"
            type="password"
            minLength={6}
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
            required
          />
        </label>
        <LoadingButton loading={salvando} loadingLabel="Salvando…">
          Salvar nova senha
        </LoadingButton>
      </form>
    </Modal>
  )
}
