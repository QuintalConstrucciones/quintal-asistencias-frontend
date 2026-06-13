import { useState } from 'react'
import { turnoService } from '@/services/configuracion.service'
import type { Turno } from '@/types/configuracion'

interface TurnoDeleteModalProps {
  turno: Turno
  onClose: () => void
  onDeleted: () => void
}

export default function TurnoDeleteModal({ turno, onClose, onDeleted }: TurnoDeleteModalProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  const handleDelete = async () => {
    setDeleting(true)
    setError('')

    try {
      await turnoService.eliminar(turno.turno_id)
      onDeleted()
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { data?: { detail?: string } } }
        setError(axiosErr.response?.data?.detail || 'Error al eliminar el turno')
      } else {
        setError('Error al eliminar el turno')
      }
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Eliminar turno</h3>
        <p className="text-sm text-gray-500 break-words">
          ¿Eliminar el turno <strong>{turno.nombre}</strong>?
        </p>
        {turno.asignados && turno.asignados > 0 ? (
          <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-3">
            Este turno tiene {turno.asignados} trabajador{turno.asignados > 1 ? 'es' : ''} asignado
            {turno.asignados > 1 ? 's' : ''}
          </p>
        ) : null}

        {error && (
          <div className="mt-3 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 hover:rounded-lg transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
          >
            {deleting ? 'Eliminando...' : 'Eliminar'}
          </button>
        </div>
      </div>
    </div>
  )
}
