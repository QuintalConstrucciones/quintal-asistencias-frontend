import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Clock, AlertTriangle, Timer } from 'lucide-react'
import { importacionService } from '@/services/importacion.service'
import type { ImportacionDetalle, RegistroRawItem } from '@/types/importacion'

function resultadoDisplay(item: RegistroRawItem): { label: string; className: string } {
  if (item.resultado === 'duplicado')
    return { label: 'duplicado', className: 'text-gray-400' }
  if (item.resultado === 'empleado_no_encontrado')
    return { label: 'no registrado', className: 'text-red-500 font-medium' }
  // procesado — mostrar estado de asistencia real
  if (item.tuvo_retardo === 1)
    return { label: 'retardo', className: 'text-amber-600 font-medium' }
  if (item.asistencia_estado === 'puntual')
    return { label: 'puntual', className: 'text-green-700 font-medium' }
  if (item.asistencia_estado === 'falta')
    return { label: 'falta', className: 'text-red-500 font-medium' }
  if (item.asistencia_estado === 'incompleta')
    return { label: 'incompleta', className: 'text-gray-500' }
  return { label: item.resultado, className: 'text-gray-500' }
}

function formatFechaHora(raw: string): string {
  const d = new Date(raw)
  if (isNaN(d.getTime())) return raw
  const fecha = d.toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit' })
  const hora = d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  return `${fecha.split('/').reverse().join('-')} ${hora}`
}

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: string | number
  sub: string
  highlight?: 'green' | 'amber' | 'red' | 'default'
  redBorder?: boolean
}

function StatCard({ icon, label, value, sub, highlight = 'default', redBorder = false }: StatCardProps) {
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

export default function DetalleImportacion() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [detalle, setDetalle] = useState<ImportacionDetalle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    importacionService
      .getDetalle(Number(id))
      .then((d) => setDetalle(d))
      .catch(() => setError('No se pudo cargar el detalle de la importación'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <div className="py-12 text-center text-sm text-gray-500">Cargando...</div>
  }

  if (error || !detalle) {
    return (
      <div className="py-12 text-center text-sm text-red-600">
        {error || 'Importación no encontrada'}
      </div>
    )
  }

  const iconProps = { size: 15, className: 'text-gray-400' }

  return (
    <div className="flex flex-col gap-5">
      {/* Volver */}
      <div>
        <button
          onClick={() => navigate('/asistencia/historial')}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} />
          Volver al historial
        </button>
      </div>

      {/* Cards de resumen */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          icon={<CheckCircle2 {...iconProps} />}
          label="Procesados"
          value={detalle.procesados}
          sub="registros válidos guardados"
          highlight="green"
        />
        <StatCard
          icon={<Clock {...iconProps} />}
          label="Duplicados descartados"
          value={detalle.duplicados_descartados}
          sub="menos de 30s de diferencia"
          highlight="amber"
        />
        <StatCard
          icon={<AlertTriangle {...iconProps} />}
          label="IDs no registrados"
          value={detalle.no_registrados}
          sub="resueltos tras la importación"
          highlight={detalle.no_registrados > 0 ? 'red' : 'default'}
          redBorder={detalle.no_registrados > 0}
        />
        <StatCard
          icon={<Timer {...iconProps} />}
          label="Tiempo de proceso"
          value={`${detalle.tiempo_proceso}s`}
          sub="RNF-3 cumplido"
        />
      </div>

      {/* Tabla de registros */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Registros de la importación</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Resultado del procesamiento ·{' '}
            <span className="text-quintal">Registros guardados automáticamente</span>
          </p>
        </div>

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
            {detalle.registros.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-gray-500">
                  Sin registros
                </td>
              </tr>
            ) : (
              detalle.registros.map((r, idx) => {
                const res = resultadoDisplay(r)
                return (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3 text-sm font-medium text-quintal tabular-nums">
                      {r.numero_empleado_raw}
                    </td>
                    <td className="px-5 py-3 text-sm font-semibold text-gray-900">
                      {r.nombre_raw || <span className="text-gray-400 font-normal italic">desconocido</span>}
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
      </div>
    </div>
  )
}
