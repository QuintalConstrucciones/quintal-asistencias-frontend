import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { trabajadorService } from '@/services/trabajador.service'

interface Props {
  trabajadorId: number
  nombreCompleto: string
  onClose: () => void
  onDadoDeBaja: () => void
}

export default function DarDeBajaModal({
  trabajadorId,
  nombreCompleto,
  onClose,
  onDadoDeBaja
}: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleConfirmar = async () => {
    setLoading(true)
    setError('')
    try {
      await trabajadorService.darDeBaja(trabajadorId)
      onDadoDeBaja()
    } catch {
      setError('Ocurrió un error al dar de baja al trabajador. Intenta de nuevo.')
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
            <AlertTriangle size={20} className="text-red-600" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">Dar de baja al trabajador</h2>
            <p className="mt-1 text-sm text-gray-600">
              ¿Estás seguro de que deseas dar de baja a{' '}
              <span className="font-semibold text-gray-800">{nombreCompleto}</span>? Esta acción
              marcará al trabajador como inactivo en el sistema.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirmar}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Procesando...' : 'Dar de baja'}
          </button>
        </div>
      </div>
    </div>
  )
}
