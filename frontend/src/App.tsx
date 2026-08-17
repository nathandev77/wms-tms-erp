import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ProdutosPage from './pages/ProdutosPage'
import ArmazemPage from './pages/ArmazemPage'
import EstoquePage from './pages/EstoquePage'
import RecebimentoPage from './pages/RecebimentoPage'
import ExpedicaoPage from './pages/ExpedicaoPage'
import RelatoriosPage from './pages/RelatoriosPage'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#162040',
            color: '#f0f4ff',
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: '10px',
            fontSize: '0.875rem',
            fontFamily: 'Inter, sans-serif',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#0f1629' } },
          error:   { iconTheme: { primary: '#f43f5e', secondary: '#0f1629' } },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"   element={<DashboardPage />} />
          <Route path="produtos"    element={<ProdutosPage />} />
          <Route path="armazem"     element={<ArmazemPage />} />
          <Route path="estoque"     element={<EstoquePage />} />
          <Route path="recebimento" element={<RecebimentoPage />} />
          <Route path="expedicao"   element={<ExpedicaoPage />} />
          <Route path="relatorios"  element={<RelatoriosPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
