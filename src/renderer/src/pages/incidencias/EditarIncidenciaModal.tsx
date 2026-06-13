import { useState } from 'react'
import { X, User } from 'lucide-react'
import { incidenciaService } from '@/services/incidencia.service'
import {
  TIPOS_INCIDENCIA,
  TIPO_INCIDENCIA_LABELS,
  type IncidenciaListItem,
  type TipoIncidencia
} from '@/types/incidencia'
import { mensajeError } from '@/utils/trabajador'

interface Props {
  incidencia: IncidenciaListItem
  onClose: () => void
  onSaved: () => void
}

export default function EditarIncidenciaModal({ incidencia, onClose, onSaved }: Props) {
  const [tipo, setTipo] = useState<TipoIncidencia>(incidencia.tipo)
  const [observaciones, setObservaciones] = useState(incidencia.observaciones ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function guardar(): Promise<void> {
    if (!observaciones.trim()) {
      setError('La observación es obligatoria.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await incidenciaService.actualizar(incidencia.folio, {
        tipo,
        observaciones: observaciones.trim()
      })
      onSaved()
    } catch (err) {
      setError(mensajeError(err, 'No se pudieron guardar los cambios. Inténtalo de nuevo.'))
      setSaving(false)
    }
  }

  const inputClass =
    'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">
            Editar incidencia {incidencia.folio}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-4">
          {/* Trabajador (solo lectura) */}
          <div className="flex flex-col gap-1">
            <span className="text-sm text-quintal">Trabajador</span>
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5">
              <div className="w-8 h-8 rounded-full bg-quintal flex items-center justify-center shrink-0">
                <User size={15} className="text-white" />
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-gray-900">{incidencia.trabajador}</p>
                <p className="text-xs text-gray-500">Núm. empleado {incidencia.numero_empleado}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Tipo */}
            <div className="flex flex-col gap-1">
              <label className="text-sm text-quintal">
                Tipo de incidencia <span className="text-red-500">*</span>
              </label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value as TipoIncidencia)}
                className={`${inputClass} cursor-pointer`}
              >
                {TIPOS_INCIDENCIA.map((t) => (
                  <option key={t} value={t}>
                    {TIPO_INCIDENCIA_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            {/* Observación */}
            <div className="flex flex-col gap-1">
              <label className="text-sm text-quintal">
                Observación <span className="text-red-500">*</span>
              </label>
              <textarea
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Describe el motivo de la incidencia..."
                className={`${inputClass} resize-none`}
              />
            </div>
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
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </div>
    </div>
  )
}
