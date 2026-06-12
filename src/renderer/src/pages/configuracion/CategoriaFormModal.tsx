import { useState } from 'react'
import { X } from 'lucide-react'
import { categoriaService } from '@/services/configuracion.service'
import { validate, required, minLength, maxLength, noSpecialChars } from '@/utils/validators'
import type { Categoria, CategoriaFormData } from '@/types/configuracion'

interface CategoriaFormModalProps {
  categoria: Categoria | null
  onClose: () => void
  onSaved: () => void
}

export default function CategoriaFormModal({
  categoria,
  onClose,
  onSaved
}: CategoriaFormModalProps) {
  const [form, setForm] = useState<CategoriaFormData>({
    nombre: categoria?.nombre || '',
    descripcion: categoria?.descripcion || ''
  })
  const [errors, setErrors] = useState<{ nombre?: string; descripcion?: string }>({})
  const [apiError, setApiError] = useState('')
  const [saving, setSaving] = useState(false)

  const validateForm = (): boolean => {
    const nombreError = validate(
      required(form.nombre, 'Nombre'),
      minLength(form.nombre, 3, 'Nombre'),
      maxLength(form.nombre, 100, 'Nombre'),
      noSpecialChars(form.nombre, 'Nombre')
    )

    const descripcionError = form.descripcion.trim()
      ? validate(maxLength(form.descripcion, 255, 'Descripción'))
      : ''

    setErrors({ nombre: nombreError, descripcion: descripcionError })
    return !nombreError && !descripcionError
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    setApiError('')

    try {
      if (categoria) {
        await categoriaService.actualizar(categoria.categoria_id, form)
      } else {
        await categoriaService.crear(form)
      }
      onSaved()
    } catch {
      setApiError('Error al guardar la categoría')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-gray-900">
            {categoria ? 'Editar categoría' : 'Nueva categoría laboral'}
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
          <div>
            <label className="block text-sm text-gray-600 mb-1.5">Nombre *</label>
            <input
              type="text"
              value={form.nombre}
              onChange={(e) => {
                setForm({ ...form, nombre: e.target.value })
                if (errors.nombre) setErrors({ ...errors, nombre: '' })
              }}
              placeholder="Ej. Media cuchara"
              className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none transition-colors ${
                errors.nombre
                  ? 'border-red-300 focus:border-red-400 focus:ring-1 focus:ring-red-400'
                  : 'border-gray-300 focus:border-quintal focus:ring-1 focus:ring-quintal'
              }`}
            />
            {errors.nombre && <p className="text-xs text-red-500 mt-1">{errors.nombre}</p>}
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1.5">Descripción</label>
            <textarea
              value={form.descripcion}
              onChange={(e) => {
                setForm({ ...form, descripcion: e.target.value })
                if (errors.descripcion) setErrors({ ...errors, descripcion: '' })
              }}
              placeholder="Descripción del puesto y responsabilidades"
              rows={3}
              className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none resize-none transition-colors ${
                errors.descripcion
                  ? 'border-red-300 focus:border-red-400 focus:ring-1 focus:ring-red-400'
                  : 'border-gray-300 focus:border-quintal focus:ring-1 focus:ring-quintal'
              }`}
            />
            {errors.descripcion && (
              <p className="text-xs text-red-500 mt-1">{errors.descripcion}</p>
            )}
            <p className="text-xs text-gray-400 mt-1 text-right">{form.descripcion.length}/255</p>
          </div>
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
