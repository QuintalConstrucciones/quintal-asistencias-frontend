export interface DiaColumna {
  fecha: string
  etiqueta: string
}

export interface ReporteSemanalItem {
  numero_empleado: string
  nombre: string
  categoria: string
  badges: string[]
  dias_trabajados: number
  retardos: number
  faltas: number
}

export interface ReporteSemanalResponse {
  fecha_inicio: string
  fecha_fin: string
  dias: DiaColumna[]
  total: number
  data: ReporteSemanalItem[]
}

export interface ReporteDiarioItem {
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

export interface ReporteDiarioResponse {
  fecha: string
  total: number
  data: ReporteDiarioItem[]
}

export type FormatoExport = 'pdf' | 'excel'

/** Significado de cada indicador del reporte semanal. */
export const BADGE_LABELS: Record<string, string> = {
  A: 'Asistió',
  R: 'Retardo',
  F: 'Falta',
  PS: 'Permiso sin goce',
  I: 'Incapacidad',
  AT: 'Accidente trabajo',
  J: 'Justificada',
  IC: 'Incompleta',
  S: 'Salió antes',
  D: 'Descanso'
}

/** Estilo (fondo + texto) de cada indicador. */
export const BADGE_STYLES: Record<string, string> = {
  A: 'bg-green-100 text-green-800',
  R: 'bg-amber-100 text-amber-800',
  F: 'bg-red-100 text-red-700',
  PS: 'bg-yellow-100 text-yellow-800',
  I: 'bg-orange-100 text-orange-800',
  AT: 'bg-rose-100 text-rose-700',
  J: 'bg-blue-100 text-blue-800',
  IC: 'bg-gray-100 text-gray-600',
  S: 'bg-sky-100 text-sky-700',
  D: 'bg-gray-100 text-gray-500'
}

/** Orden de la leyenda de simbología. */
export const BADGE_ORDEN = ['A', 'R', 'PS', 'I', 'AT', 'J', 'F', 'S', 'IC', 'D'] as const
