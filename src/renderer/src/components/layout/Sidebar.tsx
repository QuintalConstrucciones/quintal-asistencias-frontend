import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardCheck,
  AlertTriangle,
  Users,
  BarChart2,
  Settings,
  LogOut
} from 'lucide-react'

const navItems = [
  {
    section: 'OPERACIÓN',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Asistencia', path: '/asistencia', icon: ClipboardCheck },
      { label: 'Incidencias', path: '/incidencias', icon: AlertTriangle }
    ]
  },
  {
    section: 'ADMINISTRACIÓN',
    items: [
      { label: 'Trabajadores', path: '/trabajadores', icon: Users },
      { label: 'Reportes', path: '/reportes', icon: BarChart2 },
      { label: 'Configuración', path: '/configuracion/categorias', icon: Settings }
    ]
  }
]

export default function Sidebar() {
  const navigate = useNavigate()
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}')

  const initials = usuario.nombre
    ? usuario.nombre
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'U'

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    navigate('/login')
  }

  return (
    <aside className="w-52 bg-[#1a1a1a] text-white flex flex-col shrink-0">
      {/* Brand */}
      <div className="px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold bg-[#C2703E]">
            Q
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">Quintal</p>
            <p className="text-[11px] text-gray-400 uppercase tracking-wider">Construcciones</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {navItems.map((group) => (
          <div key={group.section}>
            <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider mb-2 px-2">
              {group.section}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white font-medium'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    <item.icon size={16} className="shrink-0" />
                    <span className="flex-1">{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-3 border-t border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#C2703E]/20 text-[#C2703E] flex items-center justify-center text-[11px] font-bold shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] text-white truncate">{usuario.nombre || 'Usuario'}</p>
            <p className="text-[11px] text-gray-500 truncate">{usuario.rol || 'Sin rol'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-gray-500 hover:text-white transition-colors shrink-0"
            title="Cerrar sesión"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  )
}
