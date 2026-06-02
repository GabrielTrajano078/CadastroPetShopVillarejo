import { useApiHealth } from '../../context/ApiHealthContext'

export function ApiOfflineBanner() {
  const { online, checking, verificar } = useApiHealth()

  if (online) return null

  return (
    <div className="api-offline-banner" role="alert">
      <div className="api-offline-banner-text">
        <strong>API indisponível.</strong> Verifique se o MongoDB e o backend Spring Boot estão rodando
        (porta 8080). Erro 502 no frontend geralmente significa que a API não está ativa.
      </div>
      <button type="button" className="panel-cancel-btn" onClick={() => void verificar()} disabled={checking}>
        {checking ? 'Verificando…' : 'Tentar novamente'}
      </button>
    </div>
  )
}
