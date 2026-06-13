import { AxiosError } from 'axios'
import type { Turno } from '@/types/configuracion'
import type { TrabajadorFormData, TrabajadorPayload } from '@/types/trabajador'

export type TrabajadorErrores = Partial<Record<keyof TrabajadorFormData, string>>

export const DIAS_SEMANA: Record<number, string> = {
  0: 'Domingo',
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado'
}

/** Opciones de día para los selects de excepción, en orden Lunes→Domingo. */
export const DIAS_OPCIONES: { value: number; label: string }[] = [1, 2, 3, 4, 5, 6, 0].map((d) => ({
  value: d,
  label: DIAS_SEMANA[d]
}))

/** Etiqueta de un turno para los selects: "General matutino — 07:00 a 17:00" o "Descanso". */
export function turnoLabel(turno: Turno): string {
  if (turno.hora_entrada && turno.hora_salida) {
    return `${turno.nombre} — ${turno.hora_entrada.slice(0, 5)} a ${turno.hora_salida.slice(0, 5)}`
  }
  return turno.nombre
}

/** Extrae el mensaje `detail` de un error de axios, con un fallback. */
export function mensajeError(err: unknown, fallback: string): string {
  const detail = (err as AxiosError<{ detail?: string }>)?.response?.data?.detail
  return typeof detail === 'string' ? detail : fallback
}

// ── Validación ───────────────────────────────────────────────────────────────

export function validarDatosPersonales(form: TrabajadorFormData): TrabajadorErrores {
  const e: TrabajadorErrores = {}
  if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio'
  if (!form.apellido_paterno.trim()) e.apellido_paterno = 'El apellido paterno es obligatorio'
  if (!form.curp.trim()) e.curp = 'La CURP es obligatoria'
  else if (form.curp.trim().length !== 18) e.curp = 'La CURP debe tener 18 caracteres'
  if (form.nss.trim() && !/^\d{11}$/.test(form.nss.trim())) e.nss = 'El NSS debe tener 11 dígitos'
  if (!form.fecha_nacimiento) e.fecha_nacimiento = 'La fecha de nacimiento es obligatoria'
  return e
}

export function validarInformacionLaboral(form: TrabajadorFormData): TrabajadorErrores {
  const e: TrabajadorErrores = {}
  if (!form.numero_empleado.trim()) e.numero_empleado = 'El número de empleado es obligatorio'
  if (!form.fecha_ingreso) e.fecha_ingreso = 'La fecha de ingreso es obligatoria'
  if (form.categoria_id == null) e.categoria_id = 'Selecciona una categoría'
  if (form.turno_default_id == null) e.turno_default_id = 'Selecciona un turno default'
  return e
}

/** Convierte el estado del formulario en el payload que espera la API. */
export function formToPayload(form: TrabajadorFormData): TrabajadorPayload {
  return {
    numero_empleado: form.numero_empleado.trim(),
    nombre: form.nombre.trim(),
    apellido_paterno: form.apellido_paterno.trim(),
    apellido_materno: form.apellido_materno.trim() || null,
    curp: form.curp.trim() || null,
    nss: form.nss.trim() || null,
    fecha_nacimiento: form.fecha_nacimiento || null,
    fecha_ingreso: form.fecha_ingreso || null,
    categoria_id: form.categoria_id as number,
    turno_default_id: form.turno_default_id as number,
    excepciones: form.excepciones.map((ex) => ({
      dia_semana: ex.dia_semana,
      turno_id: ex.turno_id
    }))
  }
}
