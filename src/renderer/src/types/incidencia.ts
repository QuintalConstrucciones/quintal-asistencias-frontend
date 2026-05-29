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
