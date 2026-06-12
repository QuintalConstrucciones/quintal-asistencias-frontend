import { useState, useEffect, useCallback } from 'react'
import { Search, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { incidenciaService } from '@/services/incidencia.service'
import {
  TIPOS_INCIDENCIA,
  TIPO_INCIDENCIA_LABELS,
  TIPO_INCIDENCIA_STYLES,
  type IncidenciaListItem
} from '@/types/incidencia'
import { infoPeriodo } from '@/utils/periodo'
import EditarIncidenciaModal from '@/pages/incidencias/EditarIncidenciaModal'
import EliminarIncidenciaModal from '@/pages/incidencias/EliminarIncidenciaModal'

const PER_PAGE = 50

export default function Incidencias() {
  const [items, setItems] = useState<IncidenciaListItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [buscarInput, setBuscarInput] = useState('')
  const [buscar, setBuscar] = useState('')
  const [tipo, setTipo] = useState('')

  const [editando, setEditando] = useState<IncidenciaListItem | null>(null)
  const [eliminando, setEliminando] = useState<IncidenciaListItem | null>(null)

  const periodo = infoPeriodo()
  const totalPages = Math.ceil(total / PER_PAGE)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await incidenciaService.listar({
        buscar: buscar || undefined,
        tipo: tipo || undefined,
        page,
        per_page: PER_PAGE
      })
      setItems(res.data)
      setTotal(res.total)
    } catch {
      setError('Error al cargar las incidencias')
    } finally {
      setLoading(false)
    }
  }, [buscar, tipo, page])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  const handleBuscarKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter') {
      setPage(1)
      setBuscar(buscarInput)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Incidencias del período</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Sem. {periodo.semana} · {periodo.rango} · Período abierto · {total}{' '}
          {total === 1 ? 'incidencia registrada' : 'incidencias registradas'}
        </p>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por trabajador o ID..."
            value={buscarInput}
            onChange={(e) => setBuscarInput(e.target.value)}
            onKeyDown={handleBuscarKeyDown}
            className="pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal"
          />
        </div>

        <select
          value={tipo}
          onChange={(e) => {
            setPage(1)
            setTipo(e.target.value)
          }}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal cursor-pointer bg-white"
        >
          <option value="">Todos los tipos</option>
          {TIPOS_INCIDENCIA.map((t) => (
            <option key={t} value={t}>
              {TIPO_INCIDENCIA_LABELS[t]}
            </option>
          ))}
        </select>

        {!loading && (
          <span className="ml-auto text-sm text-quintal font-medium">{total} incidencias</span>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Tabla */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="border-b border-gray-200">
                {[
                  'Folio',
                  'Núm. Emp.',
                  'Trabajador',
                  'Tipo',
                  'Fecha',
                  'Observación',
                  'Registrada por'
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3"
                  >
                    {h}
                  </th>
                ))}
                <th className="px-4 py-3 w-20" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-500">
                    Sin incidencias registradas
                  </td>
                </tr>
              ) : (
                items.map((inc) => {
                  const estilo = TIPO_INCIDENCIA_STYLES[inc.tipo] ?? {
                    dot: 'bg-gray-400',
                    bg: 'bg-gray-100',
                    text: 'text-gray-600'
                  }
                  return (
                    <tr
                      key={inc.folio}
                      className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors align-top"
                    >
                      <td className="px-4 py-3.5 text-sm font-medium text-quintal tabular-nums">
                        {inc.folio}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-700 tabular-nums">
                        {inc.numero_empleado}
                      </td>
                      <td className="px-4 py-3.5 text-sm font-semibold text-gray-900">
                        {inc.trabajador}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${estilo.bg} ${estilo.text}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${estilo.dot}`} />
                          {TIPO_INCIDENCIA_LABELS[inc.tipo] ?? inc.tipo}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-700 tabular-nums">
                        {inc.fecha}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-600 max-w-xs">
                        {inc.observaciones || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-sm">
                        <div className="text-gray-700 font-medium">{inc.registrada_por}</div>
                        <div className="text-xs text-gray-400 tabular-nums">{inc.created_at}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditando(inc)}
                            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                            title="Editar"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => setEliminando(inc)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-gray-100 rounded transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-white">
            <p className="text-sm text-gray-600">
              Página {page} de {totalPages} · {total} incidencias
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modales */}
      {editando && (
        <EditarIncidenciaModal
          incidencia={editando}
          onClose={() => setEditando(null)}
          onSaved={() => {
            setEditando(null)
            void fetchData()
          }}
        />
      )}
      {eliminando && (
        <EliminarIncidenciaModal
          incidencia={eliminando}
          onClose={() => setEliminando(null)}
          onDeleted={() => {
            setEliminando(null)
            void fetchData()
          }}
        />
      )}
    </div>
  )
}
