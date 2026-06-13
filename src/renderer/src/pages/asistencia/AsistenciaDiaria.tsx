import { useState, useEffect, useCallback } from 'react'
import { Search, FileText, Plus, Pencil, Trash2 } from 'lucide-react'
import { asistenciaService } from '@/services/asistencia.service'
import { categoriaService } from '@/services/configuracion.service'
import type { AsistenciaDiariaItem } from '@/types/asistencia'
import type { Categoria } from '@/types/configuracion'
import ActividadModal from '@/pages/asistencia/ActividadModal'
import EliminarActividadModal from '@/pages/asistencia/EliminarActividadModal'
import RegistrarIncidenciaModal from '@/pages/asistencia/RegistrarIncidenciaModal'

const PER_PAGE = 25

function hoy(): string {
  return new Date().toISOString().split('T')[0]
}

function formatUltimaActualizacion(fecha: Date): string {
  const ahora = new Date()
  const mismodia =
    fecha.getDate() === ahora.getDate() &&
    fecha.getMonth() === ahora.getMonth() &&
    fecha.getFullYear() === ahora.getFullYear()
  const hora = fecha.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })
  return mismodia ? `hoy ${hora}` : fecha.toLocaleDateString('es-MX') + ' ' + hora
}

interface EstadoBadge {
  label: string
  dot: string
  bg: string
  text: string
}

// Los flags de asistencia son independientes: un trabajador puede ser puntual
// y a la vez salir antes, llegar con retardo y salir antes, etc. Por eso se
// devuelve una lista de badges en lugar de uno solo con prioridad.
function estadoBadges(item: AsistenciaDiariaItem): EstadoBadge[] {
  // Falta: caso terminal, no se combina con otros estados.
  if (item.estado === 'falta')
    return [{ label: 'Falta', dot: 'bg-red-500', bg: 'bg-red-100', text: 'text-red-700' }]

  const badges: EstadoBadge[] = []

  // Estado de entrada: retardo o puntual.
  if (item.tuvo_retardo)
    badges.push({ label: 'Retardo', dot: 'bg-amber-400', bg: 'bg-amber-100', text: 'text-amber-700' })
  else if (item.estado === 'puntual')
    badges.push({ label: 'Puntual', dot: 'bg-green-600', bg: 'bg-green-100', text: 'text-green-800' })

  // Estado de salida: salió antes (flag independiente de la entrada).
  if (item.salio_antes)
    badges.push({ label: 'Salió antes', dot: 'bg-sky-500', bg: 'bg-sky-100', text: 'text-sky-700' })

  // Incompleta: falta registrar una de las checadas.
  if (item.estado === 'incompleta')
    badges.push({ label: 'Incompleta', dot: 'bg-gray-400', bg: 'bg-gray-100', text: 'text-gray-600' })

  if (badges.length === 0)
    badges.push({ label: item.estado, dot: 'bg-gray-400', bg: 'bg-gray-100', text: 'text-gray-600' })

  return badges
}

const ESTADOS = [
  { value: 'todos', label: 'Estado: todos' },
  { value: 'puntual', label: 'Puntual' },
  { value: 'falta', label: 'Falta' },
  { value: 'incompleta', label: 'Incompleta' }
]

export default function AsistenciaDiaria() {
  const [fecha, setFecha] = useState(hoy())
  const [estado, setEstado] = useState('todos')
  const [categoriaId, setCategoriaId] = useState('todas')
  const [buscarInput, setBuscarInput] = useState('')
  const [buscar, setBuscar] = useState('')
  const [page, setPage] = useState(1)

  const [data, setData] = useState<AsistenciaDiariaItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [ultimaActualizacion, setUltimaActualizacion] = useState<Date | null>(null)

  const [categorias, setCategorias] = useState<Categoria[]>([])

  const [actividadModal, setActividadModal] = useState<AsistenciaDiariaItem | null>(null)
  const [eliminarActividad, setEliminarActividad] = useState<AsistenciaDiariaItem | null>(null)
  const [incidenciaModal, setIncidenciaModal] = useState<AsistenciaDiariaItem | null>(null)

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
      const res = await asistenciaService.getDiaria({
        fecha,
        estado,
        categoria: categoriaId,
        buscar: buscar || undefined,
        page,
        per_page: PER_PAGE
      })
      setData(res.data)
      setTotal(res.total)
      setUltimaActualizacion(new Date())
    } catch {
      setError('Error al cargar el reporte de asistencia')
    } finally {
      setLoading(false)
    }
  }, [fecha, estado, categoriaId, buscar, page])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  const handleFiltro = (fn: () => void) => {
    setPage(1)
    fn()
  }

  const handleBuscarKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setPage(1)
      setBuscar(buscarInput)
    }
  }

  const desde = total === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const hasta = Math.min(page * PER_PAGE, total)
  const totalPages = Math.ceil(total / PER_PAGE)

  const selectCls =
    'text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal cursor-pointer bg-white'

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-3">
      {/* Filtros */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o ID..."
            value={buscarInput}
            onChange={(e) => setBuscarInput(e.target.value)}
            onKeyDown={handleBuscarKeyDown}
            className="pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg w-56 focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal"
          />
        </div>

        <select
          value={estado}
          onChange={(e) => handleFiltro(() => setEstado(e.target.value))}
          className={selectCls}
        >
          {ESTADOS.map((e) => (
            <option key={e.value} value={e.value}>
              {e.label}
            </option>
          ))}
        </select>

        <select
          value={categoriaId}
          onChange={(e) => handleFiltro(() => setCategoriaId(e.target.value))}
          className={selectCls}
        >
          <option value="todas">Categoría: todas</option>
          {categorias.map((c) => (
            <option key={c.categoria_id} value={String(c.categoria_id)}>
              {c.nombre}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={fecha}
          onChange={(e) => handleFiltro(() => setFecha(e.target.value))}
          className={selectCls}
        />

        {!loading && (
          <span className="ml-auto text-sm text-quintal font-medium">{total} registros</span>
        )}
      </div>

      {/* Error */}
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
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Núm.
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Trabajador
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Categoría
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Horario
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Entrada Real
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Salida Real
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Estado
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Actividad
                </th>
                <th className="px-4 py-3 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-sm text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-sm text-gray-500">
                    Sin asistencias registradas para esta fecha
                  </td>
                </tr>
              ) : (
                data.map((item) => {
                  const badges = estadoBadges(item)
                  return (
                    <tr
                      key={item.id_empleado}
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
                      <td className="px-4 py-3 text-sm text-quintal font-medium">
                        {item.horario ?? '—'}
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
                      <td className="px-4 py-3">
                        {item.actividad ? (
                          <div className="flex items-center gap-1.5">
                            <span
                              className="text-sm text-gray-700 truncate max-w-[160px]"
                              title={item.actividad}
                            >
                              {item.actividad}
                            </span>
                            <button
                              onClick={() => setActividadModal(item)}
                              className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                              title="Editar actividad"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              onClick={() => setEliminarActividad(item)}
                              className="p-1 text-gray-400 hover:text-red-600 hover:bg-gray-100 rounded transition-colors"
                              title="Eliminar actividad"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setActividadModal(item)}
                            className="inline-flex items-center gap-1 text-sm font-medium text-quintal hover:text-quintal-dark transition-colors cursor-pointer"
                          >
                            <Plus size={14} />
                            Agregar
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setIncidenciaModal(item)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                          title="Registrar incidencia"
                        >
                          <FileText size={14} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && total > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-white text-sm">
            <div className="flex items-center gap-4">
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
            {ultimaActualizacion && (
              <span className="text-quintal text-xs">
                Última actualización: {formatUltimaActualizacion(ultimaActualizacion)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Modales de actividad */}
      {actividadModal && (
        <ActividadModal
          item={actividadModal}
          onClose={() => setActividadModal(null)}
          onSaved={() => {
            setActividadModal(null)
            void fetchData()
          }}
        />
      )}
      {eliminarActividad && (
        <EliminarActividadModal
          item={eliminarActividad}
          onClose={() => setEliminarActividad(null)}
          onDeleted={() => {
            setEliminarActividad(null)
            void fetchData()
          }}
        />
      )}
      {incidenciaModal && (
        <RegistrarIncidenciaModal
          item={incidenciaModal}
          fecha={fecha}
          onClose={() => setIncidenciaModal(null)}
          onSaved={() => {
            setIncidenciaModal(null)
            void fetchData()
          }}
        />
      )}
    </div>
  )
}
