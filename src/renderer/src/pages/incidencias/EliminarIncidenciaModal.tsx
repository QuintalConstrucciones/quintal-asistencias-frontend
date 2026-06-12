import { useState } from 'react'
import { X } from 'lucide-react'
import { incidenciaService } from '@/services/incidencia.service'
import type { IncidenciaListItem } from '@/types/incidencia'
import { mensajeError } from '@/utils/trabajador'

interface Props {
  incidencia: IncidenciaListItem
  onClose: () => void
  onDeleted: () => void
}

export default function EliminarIncidenciaModal({ incidencia, onClose, onDeleted }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function eliminar(): Promise<void> {
    setLoading(true)
    setError('')
    try {
      await incidenciaService.eliminar(incidencia.folio)
      onDeleted()
    } catch (err) {
      setError(mensajeError(err, 'No se pudo eliminar la incidencia. Inténtalo de nuevo.'))
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Eliminar incidencia</h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-5">
          <p className="text-sm text-gray-700">
            ¿Eliminar la incidencia{' '}
            <span className="font-semibold text-gray-900">{incidencia.folio}</span> de{' '}
            <span className="font-semibold text-gray-900">{incidencia.trabajador}</span>?
          </p>
          {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
        </div>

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
            {loading ? 'Eliminando...' : 'Eliminar'}
          </button>
        </div>
      </div>
    </div>
  )
}
