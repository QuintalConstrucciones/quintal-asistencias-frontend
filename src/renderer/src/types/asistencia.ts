export type EstadoAsistencia = 'puntual' | 'falta' | 'incompleta'
export type BadgeAsistencia = 'A' | 'R' | 'F' | 'PS' | 'I' | 'AT' | 'J' | 'IC' | 'S' | 'D'

export interface Asistencia {
  id: number
  trabajador_id: number
  fecha: string
  entrada_real: string | null
  salida_real: string | null
  estado: EstadoAsistencia
  tuvo_retardo: number
  salio_antes: number
  actividad: string | null
  created_at?: string
  deleted_at?: string | null
}

export interface AsistenciaDiariaItem {
  asistencia_id: number
  id_empleado: number
  numero_empleado: string
  nombre: string
  categoria: string
  horario: string | null
  entrada_real: string | null
  salida_real: string | null
  estado: string
  tuvo_retardo: number
  salio_antes: number
  actividad: string | null
}

export interface AsistenciaDiariaResponse {
  fecha: string
  total: number
  page: number
  per_page: number
  data: AsistenciaDiariaItem[]
}

export interface AsistenciaSemanalItem {
  id: number
  numero_empleado: string
  nombre: string
  categoria: string
  dias: {
    lun: { badge: BadgeAsistencia }
    mar: { badge: BadgeAsistencia }
    mie: { badge: BadgeAsistencia }
    jue: { badge: BadgeAsistencia }
    vie: { badge: BadgeAsistencia }
    sab: { badge: BadgeAsistencia }
    dom: { badge: BadgeAsistencia }
  }
  dias_trabajados: number
  retardos: number
  faltas: number
}

export interface RegistroActividadItem {
  id: number
  numero_empleado: string
  nombre: string
  categoria: string
  entrada_real: string | null
  salida_real: string | null
  actividad: string | null
}
