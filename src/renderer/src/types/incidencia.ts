export type TipoIncidencia =
  | 'permiso_sin_goce'
  | 'incapacidad_imss'
  | 'accidente_trabajo'
  | 'justificada'

export interface Incidencia {
  folio: string
  tipo: TipoIncidencia
  observaciones: string
  asistencia_id: number
  usuario_sistema: number
  fecha?: string
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface IncidenciaListItem {
  folio: string
  numero_empleado: string
  trabajador: string
  tipo: TipoIncidencia
  fecha: string
  observaciones: string
  registrada_por: string
  created_at: string
}

export interface IncidenciaListResponse {
  total: number
  page: number
  per_page: number
  data: IncidenciaListItem[]
}

export interface IncidenciaUpdatePayload {
  tipo: TipoIncidencia
  observaciones: string
}

export interface IncidenciaFormData {
  trabajador_id: number | null
  tipo: TipoIncidencia | ''
  fecha: string
  observaciones: string
}

export const TIPO_INCIDENCIA_LABELS: Record<TipoIncidencia, string> = {
  permiso_sin_goce: 'Permiso sin goce',
  incapacidad_imss: 'Incapacidad IMSS',
  accidente_trabajo: 'Accidente trabajo',
  justificada: 'Justificada'
}

/** Lista ordenada de tipos para los selects. */
export const TIPOS_INCIDENCIA: TipoIncidencia[] = [
  'permiso_sin_goce',
  'incapacidad_imss',
  'accidente_trabajo',
  'justificada'
]

/** Estilo del badge por tipo: punto + fondo + texto. */
export const TIPO_INCIDENCIA_STYLES: Record<
  TipoIncidencia,
  { dot: string; bg: string; text: string }
> = {
  permiso_sin_goce: { dot: 'bg-amber-500', bg: 'bg-amber-100', text: 'text-amber-800' },
  incapacidad_imss: { dot: 'bg-orange-500', bg: 'bg-orange-100', text: 'text-orange-800' },
  accidente_trabajo: { dot: 'bg-red-500', bg: 'bg-red-100', text: 'text-red-700' },
  justificada: { dot: 'bg-green-600', bg: 'bg-green-100', text: 'text-green-800' }
}
