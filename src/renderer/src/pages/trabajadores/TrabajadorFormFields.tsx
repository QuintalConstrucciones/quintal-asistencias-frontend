import { useState } from 'react'
import { Plus, Trash2, Moon, X } from 'lucide-react'
import type { TrabajadorFormData, TurnoExcepcion } from '@/types/trabajador'
import type { Categoria, Turno } from '@/types/configuracion'
import { DIAS_SEMANA, DIAS_OPCIONES, turnoLabel } from '@/utils/trabajador'

type Errors = Partial<Record<keyof TrabajadorFormData, string>>

interface FieldProps {
  label: string
  required?: boolean
  error?: string
  children: React.ReactNode
}

function Field({ label, required, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-quintal">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  )
}

const inputClass =
  'w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal'

function inputBorder(error?: string): string {
  return error ? 'border-red-400' : 'border-gray-300'
}

// ─────────────────────────────────────────────────────────────────────────
// Paso 1 — Datos personales
// ─────────────────────────────────────────────────────────────────────────
interface DatosPersonalesProps {
  form: TrabajadorFormData
  errors: Errors
  onChange: (patch: Partial<TrabajadorFormData>) => void
}

export function DatosPersonalesFields({ form, errors, onChange }: DatosPersonalesProps) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-5">
      <Field label="Nombre(s)" required error={errors.nombre}>
        <input
          type="text"
          value={form.nombre}
          onChange={(e) => onChange({ nombre: e.target.value })}
          placeholder="Nombre(s)"
          className={`${inputClass} ${inputBorder(errors.nombre)}`}
        />
      </Field>

      <Field label="Apellido paterno" required error={errors.apellido_paterno}>
        <input
          type="text"
          value={form.apellido_paterno}
          onChange={(e) => onChange({ apellido_paterno: e.target.value })}
          placeholder="Apellido paterno"
          className={`${inputClass} ${inputBorder(errors.apellido_paterno)}`}
        />
      </Field>

      <Field label="Apellido materno" error={errors.apellido_materno}>
        <input
          type="text"
          value={form.apellido_materno}
          onChange={(e) => onChange({ apellido_materno: e.target.value })}
          placeholder="Apellido materno"
          className={`${inputClass} ${inputBorder(errors.apellido_materno)}`}
        />
      </Field>

      <Field label="CURP" required error={errors.curp}>
        <input
          type="text"
          value={form.curp}
          onChange={(e) => onChange({ curp: e.target.value.toUpperCase() })}
          placeholder="18 caracteres"
          maxLength={18}
          className={`${inputClass} font-mono ${inputBorder(errors.curp)}`}
        />
      </Field>

      <Field label="NSS" error={errors.nss}>
        <input
          type="text"
          value={form.nss}
          onChange={(e) => onChange({ nss: e.target.value })}
          placeholder="11 dígitos"
          maxLength={11}
          className={`${inputClass} ${inputBorder(errors.nss)}`}
        />
      </Field>

      <Field label="Fecha de nacimiento" required error={errors.fecha_nacimiento}>
        <input
          type="date"
          value={form.fecha_nacimiento}
          onChange={(e) => onChange({ fecha_nacimiento: e.target.value })}
          className={`${inputClass} ${inputBorder(errors.fecha_nacimiento)}`}
        />
      </Field>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────
// Paso 2 — Información laboral
// ─────────────────────────────────────────────────────────────────────────
interface InformacionLaboralProps {
  form: TrabajadorFormData
  errors: Errors
  onChange: (patch: Partial<TrabajadorFormData>) => void
  categorias: Categoria[]
  turnos: Turno[]
  onAgregarExcepcion: () => void
  onEliminarExcepcion: (diaSemana: number) => void
}

export function InformacionLaboralFields({
  form,
  errors,
  onChange,
  categorias,
  turnos,
  onAgregarExcepcion,
  onEliminarExcepcion
}: InformacionLaboralProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-x-6 gap-y-5">
        <Field label="Número de empleado" required error={errors.numero_empleado}>
          <input
            type="text"
            value={form.numero_empleado}
            onChange={(e) => onChange({ numero_empleado: e.target.value })}
            placeholder="Debe coincidir con el checador"
            className={`${inputClass} ${inputBorder(errors.numero_empleado)}`}
          />
          <span className="text-xs text-quintal/80">
            El ID debe ser el mismo configurado en el TIMEWORK A6W.
          </span>
        </Field>

        <Field label="Fecha de ingreso" required error={errors.fecha_ingreso}>
          <input
            type="date"
            value={form.fecha_ingreso}
            onChange={(e) => onChange({ fecha_ingreso: e.target.value })}
            className={`${inputClass} ${inputBorder(errors.fecha_ingreso)}`}
          />
        </Field>

        <Field label="Categoría / Puesto" required error={errors.categoria_id}>
          <select
            value={form.categoria_id ?? ''}
            onChange={(e) =>
              onChange({ categoria_id: e.target.value === '' ? null : Number(e.target.value) })
            }
            className={`${inputClass} cursor-pointer ${inputBorder(errors.categoria_id)}`}
          >
            <option value="">— Seleccionar —</option>
            {categorias.map((c) => (
              <option key={c.categoria_id} value={c.categoria_id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Turno default" required error={errors.turno_default_id}>
          <select
            value={form.turno_default_id ?? ''}
            onChange={(e) =>
              onChange({ turno_default_id: e.target.value === '' ? null : Number(e.target.value) })
            }
            className={`${inputClass} cursor-pointer ${inputBorder(errors.turno_default_id)}`}
          >
            <option value="">— Seleccionar —</option>
            {turnos.filter((t) => t.turno_id !== 1).map((t) => (
              <option key={t.turno_id} value={t.turno_id}>
                {turnoLabel(t)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {/* Excepciones */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-gray-700">Excepciones de turno por día</p>
          <button
            type="button"
            onClick={onAgregarExcepcion}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <Plus size={14} />
            Agregar
          </button>
        </div>

        {form.excepciones.length === 0 ? (
          <p className="text-xs text-gray-400 py-2">
            Sin excepciones. El trabajador usa el turno default todos los días.
          </p>
        ) : (
          <div className="flex flex-col gap-1.5">
            {form.excepciones.map((exc) => (
              <ExcepcionRow
                key={exc.dia_semana}
                exc={exc}
                onEliminar={() => onEliminarExcepcion(exc.dia_semana)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ExcepcionRow({ exc, onEliminar }: { exc: TurnoExcepcion; onEliminar: () => void }) {
  const esDescanso = !exc.hora_entrada || !exc.hora_salida
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-quintal-light/60 border border-gray-200">
      <span className="text-sm font-medium text-gray-800 w-24">{DIAS_SEMANA[exc.dia_semana]}</span>
      <span
        className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border ${
          esDescanso
            ? 'border-blue-200 text-blue-700 bg-blue-50'
            : 'border-gray-300 text-gray-700 bg-white'
        }`}
      >
        {esDescanso && <Moon size={11} />}
        {exc.turno}
      </span>
      <span className="flex-1 text-right text-xs font-mono text-gray-500">
        {exc.hora_entrada && exc.hora_salida ? `${exc.hora_entrada} – ${exc.hora_salida}` : ''}
      </span>
      <button
        type="button"
        onClick={onEliminar}
        className="p-1 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
        title="Quitar excepción"
      >
        <Trash2 size={14} />
      </button>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────
// Modal — Agregar excepción
// ─────────────────────────────────────────────────────────────────────────
interface ExcepcionModalProps {
  turnos: Turno[]
  diasDeshabilitados: number[]
  onClose: () => void
  onGuardar: (exc: TurnoExcepcion) => void
}

export function ExcepcionModal({
  turnos,
  diasDeshabilitados,
  onClose,
  onGuardar
}: ExcepcionModalProps) {
  const primerDiaLibre = DIAS_OPCIONES.find((d) => !diasDeshabilitados.includes(d.value))
  const [diaSemana, setDiaSemana] = useState<number | null>(primerDiaLibre?.value ?? null)
  const [turnoId, setTurnoId] = useState<number | null>(turnos[0]?.turno_id ?? null)

  function guardar(): void {
    if (diaSemana === null || turnoId === null) return
    const turno = turnos.find((t) => t.turno_id === turnoId)
    if (!turno) return
    onGuardar({
      dia_semana: diaSemana,
      turno_id: turno.turno_id,
      turno: turno.nombre,
      hora_entrada: turno.hora_entrada ? turno.hora_entrada.slice(0, 5) : null,
      hora_salida: turno.hora_salida ? turno.hora_salida.slice(0, 5) : null
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Agregar excepción</h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-4">
          <Field label="Día de la semana" required>
            <select
              value={diaSemana ?? ''}
              onChange={(e) => setDiaSemana(e.target.value === '' ? null : Number(e.target.value))}
              className={`${inputClass} border-gray-300 cursor-pointer`}
            >
              {DIAS_OPCIONES.map((d) => (
                <option
                  key={d.value}
                  value={d.value}
                  disabled={diasDeshabilitados.includes(d.value)}
                >
                  {d.label}
                  {diasDeshabilitados.includes(d.value) ? ' (ya asignado)' : ''}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Turno" required>
            <select
              value={turnoId ?? ''}
              onChange={(e) => setTurnoId(e.target.value === '' ? null : Number(e.target.value))}
              className={`${inputClass} border-gray-300 cursor-pointer`}
            >
              {turnos.map((t) => (
                <option key={t.turno_id} value={t.turno_id}>
                  {turnoLabel(t)}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={guardar}
            disabled={diaSemana === null || turnoId === null}
            className="px-4 py-2 text-sm font-medium text-white bg-quintal rounded-lg hover:bg-quintal-dark transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  )
}
