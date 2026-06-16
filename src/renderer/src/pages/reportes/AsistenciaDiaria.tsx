import { useState, useEffect, useCallback } from 'react'
import { reporteService } from '@/services/reporte.service'
import { categoriaService } from '@/services/configuracion.service'
import type { Categoria } from '@/types/configuracion'
import type { FormatoExport, ReporteDiarioItem } from '@/types/reporte'
import { useRegistrarExport } from '@/pages/reportes/reportesContext'

const PER_PAGE = 25

function hoy(): string {
  return new Date().toISOString().split('T')[0]
}

const SIMBOLOGIA = [
  { label: 'Puntual', dot: 'bg-green-600' },
  { label: 'Retardo', dot: 'bg-amber-500' },
  { label: 'Falta', dot: 'bg-red-500' },
  { label: 'Incompleta', dot: 'bg-gray-400' },
  { label: 'Salida antes', dot: 'bg-sky-500' },
  { label: 'Descanso', dot: 'bg-gray-300' }
]

interface EstadoBadge {
  label: string
  bg: string
  text: string
  dot: string
}

// Los flags de asistencia son independientes: un trabajador puede ser puntual
// y a la vez salir antes, llegar con retardo y salir antes, etc. Por eso se
// devuelve una lista de badges en lugar de uno solo con prioridad.
function estadoBadges(item: ReporteDiarioItem): EstadoBadge[] {
  // Falta: caso terminal, no se combina con otros estados.
  if (item.estado === 'falta')
    return [{ label: 'Falta', bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' }]

  // Descanso: caso terminal (día no laboral para el trabajador).
  if (item.estado === 'descanso')
    return [{ label: 'Descanso', bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-300' }]

  const badges: EstadoBadge[] = []

  // Estado de entrada: retardo o puntual.
  if (item.tuvo_retardo)
    badges.push({
      label: 'Retardo',
      bg: 'bg-amber-100',
      text: 'text-amber-700',
      dot: 'bg-amber-500'
    })
  else if (item.estado === 'puntual')
    badges.push({
      label: 'Puntual',
      bg: 'bg-green-100',
      text: 'text-green-800',
      dot: 'bg-green-600'
    })

  // Estado de salida: salió antes (flag independiente de la entrada).
  if (item.salio_antes)
    badges.push({ label: 'Salió antes', bg: 'bg-sky-100', text: 'text-sky-700', dot: 'bg-sky-500' })

  // Incompleta: falta registrar una de las checadas.
  if (item.estado === 'incompleta')
    badges.push({
      label: 'Incompleta',
      bg: 'bg-gray-100',
      text: 'text-gray-600',
      dot: 'bg-gray-400'
    })

  if (badges.length === 0)
    badges.push({
      label: item.estado,
      bg: 'bg-gray-100',
      text: 'text-gray-600',
      dot: 'bg-gray-400'
    })

  return badges
}

export default function ReporteDiario() {
  const [fecha, setFecha] = useState(hoy())
  const [categoriaId, setCategoriaId] = useState('todas')
  const [page, setPage] = useState(1)

  const [data, setData] = useState<ReporteDiarioItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categorias, setCategorias] = useState<Categoria[]>([])

  const registrarExport = useRegistrarExport()

  useEffect(() => {
    categoriaService
      .listar()
      .then(({ data }) => setCategorias(data))
      .catch(() => {})
  }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await reporteService.getDiario(fecha, categoriaId, page, PER_PAGE)
      setData(res.data)
      setTotal(res.total)
    } catch {
      setError('Error al cargar el reporte del día')
    } finally {
      setLoading(false)
    }
  }, [fecha, categoriaId, page])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  const exportar = useCallback(
    (formato: FormatoExport) => reporteService.exportarDiario(formato, fecha, categoriaId),
    [fecha, categoriaId]
  )
  useEffect(() => {
    registrarExport(exportar)
    return () => registrarExport(null)
  }, [exportar, registrarExport])

  const totalPages = Math.ceil(total / PER_PAGE)
  const desde = total === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const hasta = Math.min(page * PER_PAGE, total)

  const selectCls =
    'text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal cursor-pointer bg-white'

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-3">
      {/* Filtros */}
      <div className="bg-white rounded-lg border border-gray-200 p-3 flex flex-col gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="date"
            value={fecha}
            onChange={(e) => {
              setPage(1)
              setFecha(e.target.value)
            }}
            className={selectCls}
          />
          <select
            value={categoriaId}
            onChange={(e) => {
              setPage(1)
              setCategoriaId(e.target.value)
            }}
            className={selectCls}
          >
            <option value="todas">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c.categoria_id} value={String(c.categoria_id)}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Simbología */}
        <div className="flex items-center gap-4 flex-wrap text-xs text-gray-500">
          <span className="font-medium text-gray-600">Simbología:</span>
          {SIMBOLOGIA.map((s) => (
            <span key={s.label} className="inline-flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${s.dot}`} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Tabla */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden flex-1 flex flex-col min-h-0">
        <div className="overflow-auto flex-1">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0">
              <tr className="border-b border-gray-200">
                {['Núm.', 'Trabajador', 'Categoría', 'Entrada', 'Salida', 'Estado'].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-500">
                    Sin asistencias para esta fecha
                  </td>
                </tr>
              ) : (
                data.map((item) => {
                  const badges = estadoBadges(item)
                  return (
                    <tr
                      key={item.numero_empleado}
                      className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm font-medium text-quintal">
                        {item.numero_empleado}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                        {item.nombre}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded border border-gray-300 text-gray-700 bg-white">
                          {item.categoria}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-800">
                        {item.entrada_real ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-800">
                        {item.salida_real ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1">
                          {badges.map((badge) => (
                            <span
                              key={badge.label}
                              className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${badge.bg} ${badge.text}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                              {badge.label}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {!loading && total > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-white text-sm">
            <span className="text-gray-600">
              Mostrando {desde} — {hasta} de {total} registros
            </span>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-2 py-1 text-xs rounded text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Anterior
                </button>
                <span className="text-xs text-gray-500 px-1">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-2 py-1 text-xs rounded text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
