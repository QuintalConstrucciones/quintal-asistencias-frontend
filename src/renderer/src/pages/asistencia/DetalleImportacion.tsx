import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Clock, AlertTriangle, Timer } from 'lucide-react'
import { importacionService } from '@/services/importacion.service'
import type { ImportacionDetalle, NoRegistradoItem } from '@/types/importacion'
import { StatCard, RegistrosTabla } from '@/pages/asistencia/ResultadoImportacion'
import ResolverNoRegistradoModal from '@/pages/asistencia/ResolverNoRegistradoModal'

export default function DetalleImportacion() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()

  const [detalle, setDetalle] = useState<ImportacionDetalle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [resolviendo, setResolviendo] = useState<NoRegistradoItem | null>(null)

  // Se recarga cuando se navega de vuelta desde alta de trabajador (location.key cambia)
  // o cuando se ignora un ID (refreshKey cambia)
  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError('')
    importacionService
      .getDetalle(Number(id))
      .then((d) => setDetalle(d))
      .catch(() => setError('No se pudo cargar el detalle de la importación'))
      .finally(() => setLoading(false))
  }, [id, location.key, refreshKey])

  const pendientes = useMemo<NoRegistradoItem[]>(() => {
    if (!detalle) return []
    const seen = new Set<string>()
    const result: NoRegistradoItem[] = []
    for (const r of detalle.registros) {
      if (r.resultado === 'empleado_no_encontrado' && !seen.has(r.numero_empleado_raw)) {
        seen.add(r.numero_empleado_raw)
        result.push({ numero_empleado_raw: r.numero_empleado_raw, nombre_raw: r.nombre_raw })
      }
    }
    return result
  }, [detalle])

  const primerPendiente = pendientes[0]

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
  const hayPendientes = pendientes.length > 0

  return (
    <div className="flex flex-col gap-5">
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
          sub="primer registro del día válido"
          highlight="amber"
        />
        <StatCard
          icon={<AlertTriangle {...iconProps} />}
          label="IDs pendientes"
          value={pendientes.length}
          sub={hayPendientes ? 'requieren tu decisión' : 'todos resueltos'}
          highlight={hayPendientes ? 'red' : 'default'}
          redBorder={hayPendientes}
        />
        <StatCard
          icon={<Timer {...iconProps} />}
          label="Tiempo de proceso"
          value={`${detalle.tiempo_proceso}s`}
          sub="tiempo de procesamiento"
        />
      </div>

      {/* Alerta de IDs pendientes */}
      {hayPendientes && primerPendiente && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
          <AlertTriangle size={18} className="text-red-500 shrink-0" />
          <div className="flex-1 text-sm">
            <p className="font-semibold text-red-800">
              {pendientes.length === 1
                ? '1 ID sin resolver'
                : `${pendientes.length} IDs sin resolver`}
            </p>
            <p className="text-red-700 text-xs mt-0.5">
              {pendientes.length === 1 ? (
                <>
                  El ID #{primerPendiente.numero_empleado_raw}
                  {primerPendiente.nombre_raw ? ` (${primerPendiente.nombre_raw})` : ''} no
                  corresponde a ningún trabajador registrado.
                </>
              ) : (
                'Estos identificadores no corresponden a ningún trabajador registrado. Resuélvelos uno a uno.'
              )}
            </p>
          </div>
          <button
            onClick={() => setResolviendo(primerPendiente)}
            className="px-4 py-2 text-sm font-medium text-white bg-quintal rounded-lg hover:bg-quintal-dark transition-colors cursor-pointer shrink-0"
          >
            Resolver ahora
          </button>
        </div>
      )}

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

      {/* Modal resolver */}
      {resolviendo && (
        <ResolverNoRegistradoModal
          importacionId={detalle.importacion_id}
          item={resolviendo}
          registros={detalle.registros}
          onClose={() => setResolviendo(null)}
          onIgnorado={() => {
            setResolviendo(null)
            setRefreshKey((k) => k + 1)
          }}
          onRegistrar={(numero, nombre) => {
            navigate('/trabajadores/nuevo', {
              state: {
                altaPrefill: { numero_empleado: numero, nombre_raw: nombre },
                importacion_id: detalle.importacion_id
              }
            })
          }}
        />
      )}
    </div>
  )
}
