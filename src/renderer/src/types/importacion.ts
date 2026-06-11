export interface NoRegistradoItem {
  numero_empleado_raw: string
  nombre_raw: string | null
}

export type ResultadoRaw = 'procesado' | 'duplicado' | 'empleado_no_encontrado' | 'ignorado'

export interface RegistroRawItem {
  numero_empleado_raw: string
  nombre_raw: string | null
  evento: 'IN' | 'OUT'
  fecha_hora: string
  resultado: ResultadoRaw
  asistencia_estado: string | null
  tuvo_retardo: number | null
}

export interface IgnorarNoRegistradoResponse {
  numero_empleado_raw: string
  checadas_ignoradas: number
  no_registrados_restantes: number
}

export interface ImportacionResultado {
  importacion_id: number
  procesados: number
  duplicados_descartados: number
  no_registrados: number
  tiempo_proceso: number
  no_registrados_detalle: NoRegistradoItem[]
  registros: RegistroRawItem[]
}

export interface ImportacionDetalle {
  importacion_id: number
  fecha_importacion: string
  ruta: string
  procesados: number
  duplicados_descartados: number
  no_registrados: number
  tiempo_proceso: number
  registros: RegistroRawItem[]
}

export interface ImportacionHistorialItem {
  id: number
  fecha_importacion: string
  ruta: string
  importado_por: string
  registros_procesados: number
  errores: number
  estado: string
}

export interface ImportacionHistorialResponse {
  total: number
  page: number
  per_page: number
  data: ImportacionHistorialItem[]
}

export interface PaginatedResponse<T> {
  total: number
  page: number
  per_page?: number
  data: T[]
}

export interface AuthUser {
  id: number
  nombre: string
  email: string
  rol: string
}

export interface AuthResponse {
  token: string
  expiration: string
  usuario: AuthUser
}
