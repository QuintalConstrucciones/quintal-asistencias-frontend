import { useLocation } from 'react-router-dom'
import { Calendar } from 'lucide-react'

const routeTitles: Record<string, string> = {
  '/asistencia': 'Asistencia',
  '/incidencias': 'Incidencias',
  '/trabajadores': 'Trabajadores',
  '/reportes': 'Reportes',
  '/configuracion/categorias': 'Configuración',
  '/dashboard': 'Dashboard'
}

export default function Header() {
  const location = useLocation()
  const title = routeTitles[location.pathname] || 'Dashboard'

  const today = new Date()

  const fecha = today.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })

  const diaSemana = today.toLocaleDateString('es-MX', { weekday: 'long' })
  const diaSemanaCapitalized = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1)

  // Calcular el lunes y domingo de la semana actual
  const dayOfWeek = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)

  const formatShort = (d: Date) => d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })

  return (
    <header className="h-12 bg-white border-b border-gray-200 flex items-center px-6 shrink-0">
      <span className="text-sm text-gray-800 font-medium">{title}</span>

      <div className="flex-1" />

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 bg-orange-100 rounded-md px-2.5 py-1 text-[11px] text-[#C2703E] font-medium">
          <Calendar size={12} />
          <span>
            Período activo: {formatShort(monday)} - {formatShort(sunday)}
          </span>
        </div>
        <span className="text-[12px] text-gray-400">
          {fecha} · {diaSemanaCapitalized}
        </span>
      </div>
    </header>
  )
}
