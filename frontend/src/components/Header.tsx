import { useLocation } from 'react-router-dom'
import { Bell, RefreshCw } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

const routeTitles: Record<string, { title: string; subtitle: string }> = {
  '/dashboard':   { title: 'Dashboard',        subtitle: 'Visão geral do armazém' },
  '/produtos':    { title: 'Produtos',          subtitle: 'Cadastro e gestão de produtos' },
  '/armazem':     { title: 'Mapa do Armazém',   subtitle: 'Endereçamento e posições' },
  '/estoque':     { title: 'Estoque',           subtitle: 'Saldo e movimentações' },
  '/recebimento': { title: 'Recebimento',       subtitle: 'Entrada de mercadorias' },
  '/expedicao':   { title: 'Expedição',         subtitle: 'Pedidos e picking' },
  '/relatorios':  { title: 'Relatórios',        subtitle: 'Análises e KPIs' },
}

export default function Header() {
  const { pathname } = useLocation()
  const { user } = useAuthStore()
  const info = routeTitles[pathname] ?? { title: 'WMS', subtitle: 'Sistema de Armazém' }

  const now = new Date()
  const dateStr = now.toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  })

  return (
    <header className="header">
      <div className="header-left">
        <div className="header-title">{info.title}</div>
        <div className="header-subtitle" style={{ textTransform: 'capitalize' }}>
          {dateStr}
        </div>
      </div>
      <div className="header-right">
        <button className="header-btn" title="Recarregar" onClick={() => window.location.reload()}>
          <RefreshCw size={16} />
        </button>
        <button className="header-btn" title="Notificações">
          <Bell size={16} />
        </button>
        <div style={{
          height: 36,
          width: 1,
          background: 'var(--border-subtle)',
        }} />
        <div style={{
          fontSize: 'var(--font-size-sm)',
          color: 'var(--text-secondary)',
          fontWeight: 500,
        }}>
          {user?.nome}
        </div>
      </div>
    </header>
  )
}
