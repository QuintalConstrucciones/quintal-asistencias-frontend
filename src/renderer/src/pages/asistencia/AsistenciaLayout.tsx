import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  { label: 'Reporte del día', path: '/asistencia' },
  { label: 'Importar TXT del checador', path: '/asistencia/importar' },
  { label: 'Historial', path: '/asistencia/historial' }
]

export default function AsistenciaLayout() {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Asistencia</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Procesamiento de checadas TIMEWORK A6W y reporte diario
        </p>
      </div>

      <div className="flex gap-6 border-b border-gray-200 mb-5">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            end={tab.path === '/asistencia'}
            className={({ isActive }) =>
              `pb-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-quintal text-quintal'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        <Outlet />
      </div>
    </div>
  )
}
