import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Moon } from 'lucide-react'
import { turnoService } from '@/services/configuracion.service'
import TurnoFormModal from '@/pages/configuracion/TurnoFormModal'
import TurnoDeleteModal from '@/pages/configuracion/TurnoDeleteModal'
import type { Turno } from '@/types/configuracion'

// turno_id=1 es el turno Descanso del sistema — no editable
const TURNO_DESCANSO_ID = 1

export default function Turnos() {
  const [turnos, setTurnos] = useState<Turno[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showFormModal, setShowFormModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedTurno, setSelectedTurno] = useState<Turno | null>(null)

  const fetchTurnos = async () => {
    try {
      const { data } = await turnoService.listar({ incluirDescanso: false })
      setTurnos(data)
    } catch {
      setError('Error al cargar los turnos')
    }
  }

  useEffect(() => {
    let mounted = true

    turnoService
      .listar()
      .then(({ data }) => {
        if (mounted) {
          setTurnos(data)
        }
      })
      .catch(() => {
        if (mounted) setError('Error al cargar los turnos')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const openCreate = () => {
    setSelectedTurno(null)
    setShowFormModal(true)
  }

  const openEdit = (turno: Turno) => {
    setSelectedTurno(turno)
    setShowFormModal(true)
  }

  const openDelete = (turno: Turno) => {
    setSelectedTurno(turno)
    setShowDeleteModal(true)
  }

  const handleSaved = () => {
    setShowFormModal(false)
    void fetchTurnos()
  }

  const handleDeleted = () => {
    setShowDeleteModal(false)
    void fetchTurnos()
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Turnos de trabajo</h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Esquemas de tiempo asignables a cada trabajador
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 bg-quintal hover:bg-quintal-dark text-white text-sm font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
        >
          <Plus size={16} />
          Nuevo turno
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mx-6 mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="px-6 py-12 text-center text-sm text-gray-600">Cargando...</div>
      ) : (
        <table className="w-full table-fixed">
          <thead className="bg-gray-50">
            <tr className="border-b border-gray-200">
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-6 py-3 w-[44%]">
                Turno
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-6 py-3 w-[18%]">
                Hora entrada
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-6 py-3 w-[18%]">
                Hora salida
              </th>
              <th className="text-right text-xs font-semibold text-gray-600 uppercase tracking-wider px-6 py-3 w-[12%]">
                Asignados
              </th>
              <th className="px-6 py-3 w-20"></th>
            </tr>
          </thead>
          <tbody>
            {turnos.filter((t) => t.turno_id !== TURNO_DESCANSO_ID).map((turno) => {
              const esDescanso = turno.turno_id === TURNO_DESCANSO_ID
              return (
                <tr
                  key={turno.turno_id}
                  className={`border-b border-gray-200 transition-colors ${
                    esDescanso ? 'bg-gray-50/60' : 'hover:bg-gray-50/50'
                  }`}
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-medium text-gray-900 break-words min-w-0">
                        {turno.nombre}
                      </span>
                      {turno.cruza_medianoche === 1 && (
                        <Moon size={12} className="text-indigo-400 shrink-0" />
                      )}
                      {esDescanso && (
                        <span className="text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded font-medium shrink-0">
                          sistema
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-sm text-gray-700">{turno.hora_entrada || '—'}</td>
                  <td className="px-6 py-3.5 text-sm text-gray-700">{turno.hora_salida || '—'}</td>
                  <td className="px-6 py-3.5 text-sm text-gray-700 text-right">
                    {turno.asignados ?? 0}
                  </td>
                  <td className="px-6 py-3.5">
                    {!esDescanso && (
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => openEdit(turno)}
                          className="p-1.5 text-gray-600 hover:text-blue-800 hover:bg-blue-200 hover:rounded transition-colors cursor-pointer"
                          title="Editar"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => openDelete(turno)}
                          className="p-1.5 text-gray-600 hover:text-red-800 hover:bg-red-200 hover:rounded transition-colorsc cursor-pointer"
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
            {turnos.filter((t) => t.turno_id !== TURNO_DESCANSO_ID).length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-600">
                  No hay turnos registrados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {showFormModal && (
        <TurnoFormModal
          turno={selectedTurno}
          onClose={() => setShowFormModal(false)}
          onSaved={handleSaved}
        />
      )}

      {showDeleteModal && selectedTurno && (
        <TurnoDeleteModal
          turno={selectedTurno}
          onClose={() => setShowDeleteModal(false)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  )
}
