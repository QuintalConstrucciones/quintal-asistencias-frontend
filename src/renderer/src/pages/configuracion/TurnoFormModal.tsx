import { useState } from 'react'
import { X } from 'lucide-react'
import { turnoService } from '@/services/configuracion.service'
import { validate, required, minLength, maxLength, noSpecialChars } from '@/utils/validators'
import type { Turno, TurnoFormData } from '@/types/configuracion'

interface TurnoFormModalProps {
  turno: Turno | null
  onClose: () => void
  onSaved: () => void
}

export default function TurnoFormModal({ turno, onClose, onSaved }: TurnoFormModalProps) {
  const [form, setForm] = useState<TurnoFormData>({
    nombre: turno?.nombre || '',
    hora_entrada: turno?.hora_entrada || '',
    hora_salida: turno?.hora_salida || ''
  })
  const [errors, setErrors] = useState<{
    nombre?: string
    hora_entrada?: string
    hora_salida?: string
  }>({})
  const [apiError, setApiError] = useState('')
  const [saving, setSaving] = useState(false)

  const validateForm = (): boolean => {
    const nombreError = validate(
      required(form.nombre, 'Nombre'),
      minLength(form.nombre, 3, 'Nombre'),
      maxLength(form.nombre, 100, 'Nombre'),
      noSpecialChars(form.nombre, 'Nombre')
    )
    const entradaError = form.hora_entrada ? '' : 'Hora de entrada es obligatoria'
    const salidaError = form.hora_salida ? '' : 'Hora de salida es obligatoria'

    setErrors({ nombre: nombreError, hora_entrada: entradaError, hora_salida: salidaError })
    return !nombreError && !entradaError && !salidaError
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    setApiError('')

    try {
      if (turno) {
        await turnoService.actualizar(turno.turno_id, form)
      } else {
        await turnoService.crear(form)
      }
      onSaved()
    } catch {
      setApiError('Error al guardar el turno')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-gray-900">
            {turno ? 'Editar turno' : 'Nuevo turno de trabajo'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        {apiError && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {apiError}
          </div>
        )}

        <div className="space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-sm text-gray-600 mb-1.5">Nombre *</label>
            <input
              type="text"
              value={form.nombre}
              onChange={(e) => {
                setForm({ ...form, nombre: e.target.value })
                if (errors.nombre) setErrors({ ...errors, nombre: '' })
              }}
              placeholder="Ej. General matutino"
              className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none transition-colors ${
                errors.nombre
                  ? 'border-red-300 focus:border-red-400 focus:ring-1 focus:ring-red-400'
                  : 'border-gray-300 focus:border-quintal focus:ring-1 focus:ring-quintal'
              }`}
            />
            {errors.nombre && <p className="text-xs text-red-500 mt-1">{errors.nombre}</p>}
          </div>

          {/* Horas */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">Hora entrada *</label>
              <input
                type="time"
                value={form.hora_entrada}
                onChange={(e) => {
                  setForm({ ...form, hora_entrada: e.target.value })
                  if (errors.hora_entrada) setErrors({ ...errors, hora_entrada: '' })
                }}
                className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-800 focus:outline-none transition-colors ${
                  errors.hora_entrada
                    ? 'border-red-300 focus:border-red-400 focus:ring-1 focus:ring-red-400'
                    : 'border-gray-300 focus:border-quintal focus:ring-1 focus:ring-quintal'
                }`}
              />
              {errors.hora_entrada && (
                <p className="text-xs text-red-500 mt-1">{errors.hora_entrada}</p>
              )}
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">Hora salida *</label>
              <input
                type="time"
                value={form.hora_salida}
                onChange={(e) => {
                  setForm({ ...form, hora_salida: e.target.value })
                  if (errors.hora_salida) setErrors({ ...errors, hora_salida: '' })
                }}
                className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-800 focus:outline-none transition-colors ${
                  errors.hora_salida
                    ? 'border-red-300 focus:border-red-400 focus:ring-1 focus:ring-red-400'
                    : 'border-gray-300 focus:border-quintal focus:ring-1 focus:ring-quintal'
                }`}
              />
              {errors.hora_salida && (
                <p className="text-xs text-red-500 mt-1">{errors.hora_salida}</p>
              )}
            </div>
          </div>

          {/* Nota cruza medianoche */}
          {form.hora_entrada && form.hora_salida && form.hora_salida < form.hora_entrada && (
            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              Este turno cruza medianoche — la salida es al día siguiente
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 hover:rounded-lg transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-quintal hover:bg-quintal-dark text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}
