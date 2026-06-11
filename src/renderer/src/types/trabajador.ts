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

// ── Respuestas de la API ─────────────────────────────────────────────────────

export interface TrabajadorListItem {
  trabajador_id: number
  numero_empleado: string
  nombre: string
  curp: string | null
  nss: string | null
  categoria: string
  turno_nombre: string | null
  turno_horario: string | null
  activo: number
}

export interface TrabajadorListResponse {
  total: number
  page: number
  per_page: number
  data: TrabajadorListItem[]
}

export interface TrabajadorDetalleTurnoDefault {
  turno_id: number
  nombre: string
  hora_entrada: string
  hora_salida: string
}

export interface TrabajadorDetalleExcepcion {
  dia_semana: number
  turno_id: number
  turno_nombre: string
  hora_entrada: string | null
  hora_salida: string | null
}

export interface TrabajadorDetalle {
  trabajador_id: number
  numero_empleado: string
  nombre: string
  apellido_paterno: string
  apellido_materno: string
  curp: string
  nss: string
  fecha_nacimiento: string
  fecha_ingreso: string
  categoria_id: number
  categoria: string
  activo: number
  turno_default: TrabajadorDetalleTurnoDefault | null
  excepciones: TrabajadorDetalleExcepcion[]
}

export interface TrabajadorAsistenciaItem {
  fecha: string
  entrada_real: string | null
  salida_real: string | null
  estado: string
  tuvo_retardo: number
  salio_antes: number
}

export interface TrabajadorAsistenciaResponse {
  total: number
  data: TrabajadorAsistenciaItem[]
}

export interface TrabajadorIncidenciaItem {
  folio: string
  tipo: string
  fecha: string
  observaciones: string | null
}

export interface TrabajadorIncidenciasResponse {
  total: number
  data: TrabajadorIncidenciaItem[]
}

export interface TrabajadorBajaResponse {
  numero_empleado: string
  nombre_completo: string
}

// ── Alta / edición ───────────────────────────────────────────────────────────

export interface TrabajadorExcepcionPayload {
  dia_semana: number
  turno_id: number
}

export interface TrabajadorPayload {
  numero_empleado: string
  nombre: string
  apellido_paterno: string
  apellido_materno: string | null
  curp: string | null
  nss: string | null
  fecha_nacimiento: string | null
  fecha_ingreso: string | null
  categoria_id: number
  turno_default_id: number
  excepciones: TrabajadorExcepcionPayload[]
}

export interface TrabajadorMutacionResponse {
  numero_empleado: string
  nombre_completo: string
}
