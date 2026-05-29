export interface Trabajador {
  id: number
  numero_empleado: string
  nombre: string
  apellido_paterno: string
  apellido_materno: string
  curp: string
  nss: string
  fecha_ingreso: string
  fecha_nacimiento: string
  activo: number
  categoria_id: number
  categoria?: string
  turno?: TurnoResumen
  excepciones?: TurnoExcepcion[]
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface TurnoResumen {
  id: number
  nombre: string
  hora_entrada: string
  hora_salida: string
}

export interface TurnoExcepcion {
  dia_semana: number
  turno_id: number
  turno?: string
  hora_entrada?: string | null
  hora_salida?: string | null
}

export interface TrabajadorFormData {
  nombre: string
  apellido_paterno: string
  apellido_materno: string
  curp: string
  nss: string
  fecha_nacimiento: string
  numero_empleado: string
  fecha_ingreso: string
  categoria_id: number | null
  turno_default_id: number | null
  excepciones: TurnoExcepcion[]
}
