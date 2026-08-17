import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, Warehouse, BarChart3,
  ArrowDownToLine, ArrowUpFromLine, ClipboardList,
  LogOut, Settings, Boxes,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

const navItems = [
  {
    section: 'Principal',
    items: [
      { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
    ],
  },
  {
    section: 'Armazém',
    items: [
      { to: '/armazem',     icon: Warehouse,       label: 'Mapa do Armazém' },
      { to: '/estoque',     icon: Boxes,           label: 'Estoque' },
      { to: '/produtos',    icon: Package,         label: 'Produtos' },
    ],
  },
  {
    section: 'Operações',
    items: [
      { to: '/recebimento', icon: ArrowDownToLine, label: 'Recebimento' },
      { to: '/expedicao',   icon: ArrowUpFromLine, label: 'Expedição' },
    ],
  },
  {
    section: 'Análise',
    items: [
      { to: '/relatorios',  icon: BarChart3,       label: 'Relatórios' },
    ],
  },
]

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast.success('Logout realizado com sucesso.')
    navigate('/login')
  }

  const initials = user?.nome
    ? user.nome.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U'

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Warehouse size={20} color="white" />
        </div>
        <div className="sidebar-logo-text">
          <span className="sidebar-logo-title">WMS</span>
          <span className="sidebar-logo-subtitle">Logística</span>
        </div>
      </div>

      {/* Navegação */}
      <nav className="sidebar-nav">
        {navItems.map((group) => (
          <div key={group.section}>
            <div className="nav-section-title">{group.section}</div>
            {group.items.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''}`
                }
              >
                <Icon className="nav-item-icon" />
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer do usuário */}
      <div className="sidebar-footer">
        <div className="user-info" onClick={handleLogout} title="Clique para sair">
          <div className="user-avatar">{initials}</div>
          <div className="user-details">
            <div className="user-name">{user?.nome || 'Usuário'}</div>
            <div className="user-role">{user?.perfil_display || 'Operador'}</div>
          </div>
          <LogOut size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        </div>
      </div>
    </aside>
  )
}
