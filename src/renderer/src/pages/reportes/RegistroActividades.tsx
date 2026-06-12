import { useState, useEffect, useCallback } from 'react'
import { asistenciaService } from '@/services/asistencia.service'
import { reporteService } from '@/services/reporte.service'
import { categoriaService } from '@/services/configuracion.service'
import type { AsistenciaDiariaItem } from '@/types/asistencia'
import type { Categoria } from '@/types/configuracion'
import type { FormatoExport } from '@/types/reporte'
import { useRegistrarExport } from '@/pages/reportes/reportesContext'

const PER_PAGE = 100

function hoy(): string {
  return new Date().toISOString().split('T')[0]
}

export default function RegistroActividades() {
  const [fecha, setFecha] = useState(hoy())
  const [categoriaId, setCategoriaId] = useState('todas')
  const [page, setPage] = useState(1)

  const [data, setData] = useState<AsistenciaDiariaItem[]>([])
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
      const res = await asistenciaService.getDiaria({
        fecha,
        categoria: categoriaId,
        page,
        per_page: PER_PAGE
      })
      setData(res.data)
      setTotal(res.total)
    } catch {
      setError('Error al cargar el reporte de actividades')
    } finally {
      setLoading(false)
    }
  }, [fecha, categoriaId, page])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  const exportar = useCallback(
    (formato: FormatoExport) => reporteService.exportarActividades(formato, fecha, categoriaId),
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
      <div className="bg-white rounded-lg border border-gray-200 p-3 flex items-center gap-2 flex-wrap">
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
        <input
          type="date"
          value={fecha}
          onChange={(e) => {
            setPage(1)
            setFecha(e.target.value)
          }}
          className={selectCls}
        />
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
                {['Núm.', 'Trabajador', 'Categoría', 'Entrada', 'Salida', 'Actividad'].map((h) => (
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
                  const ausente = item.estado === 'falta'
                  return (
                    <tr
                      key={item.asistencia_id}
                      className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors"
                    >
                      <td
                        className={`px-4 py-3 text-sm font-medium ${ausente ? 'text-gray-400' : 'text-quintal'}`}
                      >
                        {item.numero_empleado}
                      </td>
                      <td
                        className={`px-4 py-3 text-sm font-semibold ${ausente ? 'text-gray-400' : 'text-gray-900'}`}
                      >
                        {item.nombre}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded border border-gray-300 text-gray-600 bg-white">
                          {item.categoria}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-700">
                        {item.entrada_real ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-700">
                        {item.salida_real ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {item.actividad ? (
                          <span className="text-gray-700">{item.actividad}</span>
                        ) : (
                          <span className="text-gray-400 italic">Sin actividad registrada</span>
                        )}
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
