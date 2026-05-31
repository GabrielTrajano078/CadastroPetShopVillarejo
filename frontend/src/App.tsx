import { AuthProvider, useAuth } from './context/AuthContext'
import { PanelShell } from './components/layout/PanelShell'
import { AuthPage } from './pages/AuthPage'
import './App.css'

function AppContent() {
  const { token } = useAuth()
  if (!token) return <AuthPage />
  return <PanelShell />
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
