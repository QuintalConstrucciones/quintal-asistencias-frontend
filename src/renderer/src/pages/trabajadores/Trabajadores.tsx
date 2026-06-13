import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Eye, Pencil, ChevronLeft, ChevronRight, Plus, UserX } from 'lucide-react'
import { trabajadorService } from '@/services/trabajador.service'
import { categoriaService, turnoService } from '@/services/configuracion.service'
import DarDeBajaModal from '@/pages/trabajadores/DarDeBajaModal'
import type { TrabajadorListItem } from '@/types/trabajador'
import type { Categoria, Turno } from '@/types/configuracion'

const PER_PAGE = 25

export default function Trabajadores() {
  const navigate = useNavigate()

  const [trabajadores, setTrabajadores] = useState<TrabajadorListItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [turnos, setTurnos] = useState<Turno[]>([])

  const [bajaTarget, setBajaTarget] = useState<{ id: number; nombre: string } | null>(null)

  const [buscar, setBuscar] = useState('')
  const [buscarInput, setBuscarInput] = useState('')
  const [categoriaId, setCategoriaId] = useState<number | null>(null)
  const [turnoId, setTurnoId] = useState<number | null>(null)
  const [activo, setActivo] = useState<number>(1)

  const totalPages = Math.ceil(total / PER_PAGE)
  const desde = total === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const hasta = Math.min(page * PER_PAGE, total)

  const fetchTrabajadores = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await trabajadorService.listar({
        buscar: buscar || undefined,
        categoria_id: categoriaId,
        turno_id: turnoId,
        activo,
        page,
        per_page: PER_PAGE
      })
      setTrabajadores(res.data)
      setTotal(res.total)
    } catch {
      setError('Error al cargar los trabajadores')
    } finally {
      setLoading(false)
    }
  }, [buscar, categoriaId, turnoId, activo, page])

  useEffect(() => {
    void fetchTrabajadores()
  }, [fetchTrabajadores])

  useEffect(() => {
    categoriaService
      .listar()
      .then(({ data }) => setCategorias(data))
      .catch(() => {})
    turnoService
      .listar({ incluirDescanso: false })
      .then(({ data }) => setTurnos(data))
      .catch(() => {})
  }, [])

  const handleBuscarKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setPage(1)
      setBuscar(buscarInput)
    }
  }

  const handleFiltroChange = (fn: () => void) => {
    setPage(1)
    fn()
  }

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Trabajadores</h1>
        <button
          onClick={() => navigate('/trabajadores/nuevo')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-quintal rounded-lg hover:bg-quintal-dark transition-colors cursor-pointer"
        >
          <Plus size={16} />
          Alta de trabajador
        </button>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o número"
            value={buscarInput}
            onChange={(e) => setBuscarInput(e.target.value)}
            onKeyDown={handleBuscarKeyDown}
            className="pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg w-72 focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal"
          />
        </div>

        <select
          value={categoriaId ?? ''}
          onChange={(e) =>
            handleFiltroChange(() =>
              setCategoriaId(e.target.value === '' ? null : Number(e.target.value))
            )
          }
          className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal cursor-pointer"
        >
          <option value="">Todas las categorías</option>
          {categorias.map((c) => (
            <option key={c.categoria_id} value={c.categoria_id}>
              {c.nombre}
            </option>
          ))}
        </select>

        <select
          value={turnoId ?? ''}
          onChange={(e) =>
            handleFiltroChange(() =>
              setTurnoId(e.target.value === '' ? null : Number(e.target.value))
            )
          }
          className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal cursor-pointer"
        >
          <option value="">Todos los turnos</option>
          {turnos.map((t) => (
            <option key={t.turno_id} value={t.turno_id}>
              {t.nombre}
            </option>
          ))}
        </select>

        <select
          value={activo}
          onChange={(e) => handleFiltroChange(() => setActivo(Number(e.target.value)))}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal cursor-pointer"
        >
          <option value={1}>Activos</option>
          <option value={0}>Inactivos</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Tabla */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden flex-1 flex flex-col">
        <div className="overflow-auto flex-1">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0">
              <tr className="border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Núm. Emp.
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Nombre Completo
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  CURP
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Categoría
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Turno
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  NSS
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Estado
                </th>
                <th className="px-4 py-3 w-16"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : trabajadores.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-gray-500">
                    No se encontraron trabajadores
                  </td>
                </tr>
              ) : (
                trabajadores.map((t) => (
                  <tr
                    key={t.trabajador_id}
                    className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors"
                  >
                    <td className="px-4 py-3.5 text-sm font-medium text-quintal">
                      {t.numero_empleado}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-gray-900">{t.nombre}</td>
                    <td className="px-4 py-3.5 text-sm text-gray-600 font-mono text-xs">
                      {t.curp || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded border border-gray-300 text-gray-700 bg-white">
                        {t.categoria}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-gray-700">
                      {t.turno_nombre ? (
                        <div>
                          <div className="font-medium text-xs text-gray-800">{t.turno_nombre}</div>
                          {t.turno_horario && (
                            <div className="text-xs text-quintal">{t.turno_horario}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-gray-600">{t.nss || '—'}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                          t.activo ? 'bg-green-100 text-green-900' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            t.activo ? 'bg-green-800' : 'bg-gray-400'
                          }`}
                        />
                        {t.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => navigate(`/trabajadores/${t.trabajador_id}`)}
                          className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors cursor-pointer"
                          title="Ver detalle"
                        >
                          <Eye size={14} />
                        </button>
                        {t.activo === 1 && (
                          <button
                            onClick={() => navigate(`/trabajadores/${t.trabajador_id}/editar`)}
                            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <Pencil size={14} />
                          </button>
                        )}
                        {t.activo === 1 && (
                          <button
                            onClick={() => setBajaTarget({ id: t.trabajador_id, nombre: t.nombre })}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                            title="Dar de baja"
                          >
                            <UserX size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {!loading && total > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-white">
            <p className="text-sm text-gray-600">
              Mostrando {desde} – {hasta} de {total} resultados
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .reduce<(number | '...')[]>((acc, p, idx, arr) => {
                  if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push('...')
                  acc.push(p)
                  return acc
                }, [])
                .map((p, idx) =>
                  p === '...' ? (
                    <span key={`ellipsis-${idx}`} className="px-1 text-gray-400 text-sm">
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setPage(p as number)}
                      className={`min-w-[32px] h-8 rounded text-sm font-medium transition-colors ${
                        page === p ? 'bg-quintal text-white' : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}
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

      {bajaTarget && (
        <DarDeBajaModal
          trabajadorId={bajaTarget.id}
          nombreCompleto={bajaTarget.nombre}
          onClose={() => setBajaTarget(null)}
          onDadoDeBaja={() => {
            setBajaTarget(null)
            void fetchTrabajadores()
          }}
        />
      )}
    </div>
  )
}
