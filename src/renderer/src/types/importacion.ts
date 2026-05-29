export interface ImportacionResultado {
  importacion_id: number
  procesados: number
  duplicados_descartados: number
  no_registrados: number
  tiempo_proceso: number
  no_registrados_detalle: NoRegistradoItem[]
  registros: RegistroRawItem[]
}

export interface NoRegistradoItem {
  numero_empleado_raw: string
  nombre_raw: string
}

export interface RegistroRawItem {
  numero_empleado: string
  nombre: string
  evento: 'IN' | 'OUT'
  fecha_hora: string
  resultado: 'procesado' | 'duplicado' | 'empleado_no_encontrado'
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
