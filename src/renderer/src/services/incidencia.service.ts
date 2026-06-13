import api from '@/services/api'
import type { IncidenciaListResponse, IncidenciaUpdatePayload, TipoIncidencia } from '@/types/incidencia'

export interface IncidenciaFiltros {
  buscar?: string
  tipo?: string
  page?: number
  per_page?: number
}

export const incidenciaService = {
  async listar(filtros: IncidenciaFiltros = {}): Promise<IncidenciaListResponse> {
    const params: Record<string, unknown> = {
      page: filtros.page ?? 1,
      per_page: filtros.per_page ?? 50
    }
    if (filtros.buscar) params.buscar = filtros.buscar
    if (filtros.tipo) params.tipo = filtros.tipo
    const { data } = await api.get('/incidencias', { params })
    return data
  },

  async actualizar(folio: string, payload: IncidenciaUpdatePayload): Promise<void> {
    await api.patch(`/incidencias/${folio}`, payload)
  },

  async eliminar(folio: string): Promise<void> {
    await api.delete(`/incidencias/${folio}`)
  },

  async crear(asistencia_id: number, tipo: TipoIncidencia, observaciones: string): Promise<void> {
    await api.post('/incidencias/create', { asistencia_id, tipo, observaciones })
  }
}
