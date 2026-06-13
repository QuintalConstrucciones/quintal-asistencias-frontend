import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { trabajadorService } from '@/services/trabajador.service'
import { categoriaService, turnoService } from '@/services/configuracion.service'
import type { TrabajadorFormData, TurnoExcepcion } from '@/types/trabajador'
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

const emptyForm: TrabajadorFormData = {
  nombre: '',
  apellido_paterno: '',
  apellido_materno: '',
  curp: '',
  nss: '',
  fecha_nacimiento: '',
  numero_empleado: '',
  fecha_ingreso: '',
  categoria_id: null,
  turno_default_id: null,
  excepciones: []
}

interface AltaPrefill {
  numero_empleado?: string
}

export default function AltaTrabajador() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as { altaPrefill?: AltaPrefill; importacion_id?: number } | null
  const prefill = state?.altaPrefill
  const importacionId = state?.importacion_id ?? null

  const [paso, setPaso] = useState<1 | 2>(1)
  const [form, setForm] = useState<TrabajadorFormData>({
    ...emptyForm,
    numero_empleado: prefill?.numero_empleado ?? ''
  })
  const [errors, setErrors] = useState<TrabajadorErrores>({})
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [turnos, setTurnos] = useState<Turno[]>([])
  const [showExcModal, setShowExcModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    categoriaService
      .listar()
      .then(({ data }) => setCategorias(data))
      .catch(() => {})
    turnoService
      .listar()
      .then(({ data }) => {
        setTurnos(data)
        const descanso = data.find((t) => t.turno_id === 1)
        if (descanso) {
          setForm((prev) => ({
            ...prev,
            excepciones: [
              {
                dia_semana: 0,
                turno_id: descanso.turno_id,
                turno: descanso.nombre,
                hora_entrada: null,
                hora_salida: null
              }
            ]
          }))
        }
      })
      .catch(() => {})
  }, [])

  function actualizar(patch: Partial<TrabajadorFormData>): void {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  function irPaso2(): void {
    const e = validarDatosPersonales(form)
    setErrors(e)
    if (Object.keys(e).length === 0) setPaso(2)
  }

  function agregarExcepcion(exc: TurnoExcepcion): void {
    setForm((prev) => ({
      ...prev,
      excepciones: [...prev.excepciones, exc].sort((a, b) => a.dia_semana - b.dia_semana)
    }))
    setShowExcModal(false)
  }

  function eliminarExcepcion(diaSemana: number): void {
    setForm((prev) => ({
      ...prev,
      excepciones: prev.excepciones.filter((ex) => ex.dia_semana !== diaSemana)
    }))
  }

  async function confirmar(): Promise<void> {
    const e = validarInformacionLaboral(form)
    setErrors(e)
    if (Object.keys(e).length > 0) return

    setSaving(true)
    setError('')
    try {
      await trabajadorService.crear(formToPayload(form))
      if (importacionId) {
        navigate(`/asistencia/importaciones/${importacionId}`)
      } else {
        navigate('/trabajadores')
      }
    } catch (err) {
      setError(mensajeError(err, 'No se pudo registrar al trabajador. Inténtalo de nuevo.'))
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      {/* Encabezado */}
      <div>
        <Link
          to="/trabajadores"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft size={14} />
          Volver al listado
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Alta de trabajador</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Completa los datos del trabajador en dos pasos
        </p>
      </div>

      {/* Stepper */}
      <Stepper paso={paso} />

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Formulario */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {paso === 1 ? (
          <>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-5">
              Datos personales
            </h2>
            <DatosPersonalesFields form={form} errors={errors} onChange={actualizar} />
          </>
        ) : (
          <>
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
          </>
        )}
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/trabajadores')}
          className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
        >
          Cancelar
        </button>

        <div className="flex items-center gap-2">
          {paso === 2 && (
            <button
              onClick={() => setPaso(1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <ChevronLeft size={15} />
              Atrás
            </button>
          )}
          {paso === 1 ? (
            <button
              onClick={irPaso2}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-quintal rounded-lg hover:bg-quintal-dark transition-colors cursor-pointer"
            >
              Siguiente
              <ChevronRight size={15} />
            </button>
          ) : (
            <button
              onClick={() => void confirmar()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-quintal rounded-lg hover:bg-quintal-dark transition-colors cursor-pointer disabled:opacity-50"
            >
              <Check size={15} />
              {saving ? 'Guardando...' : 'Confirmar alta'}
            </button>
          )}
        </div>
      </div>

      {showExcModal && (
        <ExcepcionModal
          turnos={turnos}
          diasDeshabilitados={form.excepciones.map((ex) => ex.dia_semana)}
          onClose={() => setShowExcModal(false)}
          onGuardar={agregarExcepcion}
        />
      )}
    </div>
  )
}

function Stepper({ paso }: { paso: 1 | 2 }) {
  return (
    <div className="flex items-center gap-3">
      <StepCircle numero={1} label="Datos personales" estado={paso > 1 ? 'completado' : 'activo'} />
      <div className="flex-1 h-px bg-gray-200 max-w-24" />
      <StepCircle
        numero={2}
        label="Información laboral"
        estado={paso === 2 ? 'activo' : 'pendiente'}
      />
    </div>
  )
}

function StepCircle({
  numero,
  label,
  estado
}: {
  numero: number
  label: string
  estado: 'activo' | 'completado' | 'pendiente'
}) {
  const circle =
    estado === 'activo'
      ? 'bg-quintal text-white'
      : estado === 'completado'
        ? 'bg-green-600 text-white'
        : 'bg-gray-200 text-gray-500'
  const text = estado === 'pendiente' ? 'text-gray-400' : 'text-gray-800'
  return (
    <div className="flex items-center gap-2">
      <span
        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${circle}`}
      >
        {estado === 'completado' ? <Check size={13} /> : numero}
      </span>
      <span className={`text-sm font-medium ${text}`}>{label}</span>
    </div>
  )
}
