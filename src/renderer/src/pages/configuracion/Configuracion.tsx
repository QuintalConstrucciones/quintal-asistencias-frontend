import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  { label: 'Categorías laborales', path: '/configuracion/categorias' },
  { label: 'Turnos de trabajo', path: '/configuracion/turnos' }
]

export default function Configuracion() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="text-sm text-gray-600 mt-1">
          Catálogos del sistema: categorías laborales y turnos de trabajo
        </p>
      </div>

      <div className="flex gap-6 border-b border-gray-200 mb-6">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              `pb-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                isActive ? 'border-quintal text-quintal' : 'border-transparent text-gray-600'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>

      <Outlet />
    </div>
  )
}
