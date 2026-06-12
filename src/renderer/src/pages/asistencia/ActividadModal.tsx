import { useState } from 'react'
import { X } from 'lucide-react'
import { asistenciaService } from '@/services/asistencia.service'
import type { AsistenciaDiariaItem } from '@/types/asistencia'
import { mensajeError } from '@/utils/trabajador'

interface Props {
  item: AsistenciaDiariaItem
  onClose: () => void
  onSaved: () => void
}

export default function ActividadModal({ item, onClose, onSaved }: Props) {
  const editando = Boolean(item.actividad)
  const [descripcion, setDescripcion] = useState(item.actividad ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function guardar(): Promise<void> {
    if (!descripcion.trim()) {
      setError('La descripción de la actividad es obligatoria.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await asistenciaService.guardarActividad(item.asistencia_id, descripcion.trim())
      onSaved()
    } catch (err) {
      setError(mensajeError(err, 'No se pudo guardar la actividad. Inténtalo de nuevo.'))
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">
            {editando ? 'Editar actividad' : 'Registrar actividad'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-4">
          {/* Datos de solo lectura */}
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
          </div>

          {/* Descripción */}
          <div className="flex flex-col gap-1">
            <label className="text-sm text-quintal">
              Descripción de la actividad <span className="text-red-500">*</span>
            </label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={4}
              maxLength={255}
              placeholder="Describe la actividad realizada durante la jornada..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal"
            />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={() => void guardar()}
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-white bg-quintal rounded-lg hover:bg-quintal-dark transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Guardando...' : 'Guardar actividad'}
          </button>
        </div>
      </div>
    </div>
  )
}
