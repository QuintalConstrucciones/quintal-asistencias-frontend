import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Clock, AlertTriangle, Timer } from 'lucide-react'
import { importacionService } from '@/services/importacion.service'
import type { ImportacionDetalle } from '@/types/importacion'
import { StatCard, RegistrosTabla } from '@/pages/asistencia/ResultadoImportacion'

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

        <RegistrosTabla registros={detalle.registros} />
      </div>
    </div>
  )
}
