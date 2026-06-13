import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { trabajadorService } from '@/services/trabajador.service'
import { categoriaService, turnoService } from '@/services/configuracion.service'
import type { TrabajadorFormData, TurnoExcepcion, TrabajadorDetalle } from '@/types/trabajador'
import type { Categoria, Turno } from '@/types/configuracion'
import {
  DatosPersonalesFields,
  InformacionLaboralFields,
  ExcepcionModal
} from '@/pages/trabajadores/TrabajadorFormFields'
import {
  validarDatosPersonales,
  validarInformacionLaboral,
  formToPayload,
  mensajeError,
  type TrabajadorErrores
} from '@/utils/trabajador'

function detalleAForm(d: TrabajadorDetalle): TrabajadorFormData {
  return {
    nombre: d.nombre,
    apellido_paterno: d.apellido_paterno,
    apellido_materno: d.apellido_materno ?? '',
    curp: d.curp ?? '',
    nss: d.nss ?? '',
    fecha_nacimiento: d.fecha_nacimiento ?? '',
    numero_empleado: d.numero_empleado,
    fecha_ingreso: d.fecha_ingreso ?? '',
    categoria_id: d.categoria_id,
    turno_default_id: d.turno_default?.turno_id ?? null,
    excepciones: d.excepciones.map((ex) => ({
      dia_semana: ex.dia_semana,
      turno_id: ex.turno_id,
      turno: ex.turno_nombre,
      hora_entrada: ex.hora_entrada,
      hora_salida: ex.hora_salida
    }))
  }
}

export default function EditarTrabajador() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const trabajadorId = Number(id)

  const [form, setForm] = useState<TrabajadorFormData | null>(null)
  const [errors, setErrors] = useState<TrabajadorErrores>({})
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [turnos, setTurnos] = useState<Turno[]>([])
  const [showExcModal, setShowExcModal] = useState(false)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    categoriaService
      .listar()
      .then(({ data }) => setCategorias(data))
      .catch(() => {})
    turnoService
      .listar()
      .then(({ data }) => setTurnos(data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    trabajadorService
      .getDetalle(trabajadorId)
      .then((d) => {
        // Un trabajador dado de baja es de solo lectura: no se puede editar.
        if (d.activo !== 1) {
          setLoadError('Este trabajador está dado de baja y no puede editarse.')
          return
        }
        setForm(detalleAForm(d))
      })
      .catch(() => setLoadError('No se pudo cargar la información del trabajador.'))
      .finally(() => setLoading(false))
  }, [trabajadorId])

  function actualizar(patch: Partial<TrabajadorFormData>): void {
    setForm((prev) => (prev ? { ...prev, ...patch } : prev))
  }

  function agregarExcepcion(exc: TurnoExcepcion): void {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            excepciones: [...prev.excepciones, exc].sort((a, b) => a.dia_semana - b.dia_semana)
          }
        : prev
    )
    setShowExcModal(false)
  }

  function eliminarExcepcion(diaSemana: number): void {
    setForm((prev) =>
      prev
        ? { ...prev, excepciones: prev.excepciones.filter((ex) => ex.dia_semana !== diaSemana) }
        : prev
    )
  }

  async function guardar(): Promise<void> {
    if (!form) return
    const e = { ...validarDatosPersonales(form), ...validarInformacionLaboral(form) }
    setErrors(e)
    if (Object.keys(e).length > 0) return

    setSaving(true)
    setError('')
    try {
      await trabajadorService.actualizar(trabajadorId, formToPayload(form))
      navigate(-1)
    } catch (err) {
      setError(mensajeError(err, 'No se pudieron guardar los cambios. Inténtalo de nuevo.'))
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      {/* Encabezado */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} />
          Cancelar edición
        </button>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Editar trabajador</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Los cambios no afectan el historial previo de asistencias e incidencias
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-gray-500">Cargando...</div>
      ) : loadError || !form ? (
        <div className="py-12 text-center text-sm text-red-600">
          {loadError || 'Trabajador no encontrado'}
        </div>
      ) : (
        <>
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-8">
            <div>
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-5">
                Datos personales
              </h2>
              <DatosPersonalesFields form={form} errors={errors} onChange={actualizar} />
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-5">
                Información laboral
              </h2>
              <InformacionLaboralFields
                form={form}
                errors={errors}
                onChange={actualizar}
                categorias={categorias}
                turnos={turnos}
                onAgregarExcepcion={() => setShowExcModal(true)}
                onEliminarExcepcion={eliminarExcepcion}
              />
            </div>
          </div>

          {/* Acciones */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(`/trabajadores/${trabajadorId}`)}
              className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={() => void guardar()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-quintal rounded-lg hover:bg-quintal-dark transition-colors cursor-pointer disabled:opacity-50"
            >
              <Check size={15} />
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>

          {showExcModal && (
            <ExcepcionModal
              turnos={turnos}
              diasDeshabilitados={form.excepciones.map((ex) => ex.dia_semana)}
              onClose={() => setShowExcModal(false)}
              onGuardar={agregarExcepcion}
            />
          )}
        </>
      )}
    </div>
  )
}
