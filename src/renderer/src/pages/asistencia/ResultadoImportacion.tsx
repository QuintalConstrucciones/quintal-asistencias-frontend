import type { RegistroRawItem } from '@/types/importacion'
import { resultadoDisplay, formatFechaHora } from '@/utils/importacion'

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: string | number
  sub: string
  highlight?: 'green' | 'amber' | 'red' | 'default'
  redBorder?: boolean
}

export function StatCard({
  icon,
  label,
  value,
  sub,
  highlight = 'default',
  redBorder = false
}: StatCardProps) {
  const valueColors: Record<string, string> = {
    green: 'text-green-600',
    amber: 'text-amber-600',
    red: 'text-red-600',
    default: 'text-gray-900'
  }
  return (
    <div
      className={`bg-white rounded-xl border p-5 flex flex-col gap-2 ${
        redBorder ? 'border-red-400' : 'border-gray-200'
      }`}
    >
      <div className="flex items-center gap-2 text-gray-500">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-4xl font-bold leading-none ${valueColors[highlight]}`}>{value}</p>
      <p className="text-xs text-gray-500">{sub}</p>
    </div>
  )
}

interface RegistrosTablaProps {
  registros: RegistroRawItem[]
}

export function RegistrosTabla({ registros }: RegistrosTablaProps) {
  return (
    <table className="w-full">
      <thead className="bg-gray-50">
        <tr className="border-b border-gray-200">
          <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-5 py-3">
            Núm. Emp.
          </th>
          <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-5 py-3">
            Trabajador
          </th>
          <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-5 py-3">
            Evento
          </th>
          <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-5 py-3">
            Marca de tiempo
          </th>
          <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-5 py-3">
            Resultado
          </th>
        </tr>
      </thead>
      <tbody>
        {registros.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-5 py-10 text-center text-sm text-gray-500">
              Sin registros
            </td>
          </tr>
        ) : (
          registros.map((r, idx) => {
            const res = resultadoDisplay(r)
            return (
              <tr
                key={idx}
                className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
              >
                <td className="px-5 py-3 text-sm font-medium text-quintal tabular-nums">
                  {r.numero_empleado_raw}
                </td>
                <td className="px-5 py-3 text-sm font-semibold text-gray-900">
                  {r.nombre_raw || (
                    <span className="text-gray-400 font-normal italic">desconocido</span>
                  )}
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded border ${
                      r.evento === 'IN'
                        ? 'border-gray-300 text-gray-700 bg-white'
                        : 'border-gray-300 text-gray-500 bg-gray-50'
                    }`}
                  >
                    {r.evento === 'IN' ? 'Entrada' : 'Salida'}
                  </span>
                </td>
                <td className="px-5 py-3 text-sm text-gray-700 tabular-nums">
                  {formatFechaHora(r.fecha_hora)}
                </td>
                <td className="px-5 py-3">
                  <span className={`text-sm ${res.className}`}>{res.label}</span>
                </td>
              </tr>
            )
          })
        )}
      </tbody>
    </table>
  )
}
