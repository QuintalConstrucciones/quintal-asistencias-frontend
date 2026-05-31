export interface Turno {
  turno_id: number
  nombre: string
  hora_entrada: string
  hora_salida: string
  cruza_medianoche: number
  activo: number
  asignados?: number
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface TurnoFormData {
  nombre: string
  hora_entrada: string
  hora_salida: string
}

export interface Categoria {
  categoria_id: number
  nombre: string
  descripcion: string
  activo: number
  trabajadores?: number
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface CategoriaFormData {
  nombre: string
  descripcion: string
}
