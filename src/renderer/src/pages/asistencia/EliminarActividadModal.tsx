import { useState } from 'react'
import { X, AlertTriangle } from 'lucide-react'
import { asistenciaService } from '@/services/asistencia.service'
import type { AsistenciaDiariaItem } from '@/types/asistencia'
import { mensajeError } from '@/utils/trabajador'

interface Props {
  item: AsistenciaDiariaItem
  onClose: () => void
  onDeleted: () => void
}

export default function EliminarActividadModal({ item, onClose, onDeleted }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function eliminar(): Promise<void> {
    setLoading(true)
    setError('')
    try {
      await asistenciaService.eliminarActividad(item.asistencia_id)
      onDeleted()
    } catch (err) {
      setError(mensajeError(err, 'No se pudo eliminar la actividad. Inténtalo de nuevo.'))
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Eliminar actividad</h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-4">
          {/* Aviso */}
          <div className="flex gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
            <AlertTriangle size={15} className="text-red-500 shrink-0 mt-0.5" />
            <div className="text-xs text-red-800">
              <p className="font-semibold">¿Eliminar esta actividad?</p>
              <p className="text-red-700 mt-0.5">Esta acción no se puede deshacer.</p>
            </div>
          </div>

          {/* Datos */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <span className="text-sm text-quintal">Trabajador</span>
              <span className="text-sm font-semibold text-gray-900">{item.nombre}</span>
            </div>
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <span className="text-sm text-quintal">Asistencia</span>
              <span className="text-sm font-mono text-gray-700">
                {item.entrada_real ?? '—'} – {item.salida_real ?? '—'}
              </span>
            </div>
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-2">
              <span className="text-sm text-quintal shrink-0">Actividad</span>
              <span className="text-sm text-gray-700 text-right">{item.actividad}</span>
            </div>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={() => void eliminar()}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Eliminando...' : 'Eliminar actividad'}
          </button>
        </div>
      </div>
    </div>
  )
}
