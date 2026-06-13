import api from '@/services/api'
import type {
  TrabajadorListResponse,
  TrabajadorDetalle,
  TrabajadorAsistenciaResponse,
  TrabajadorIncidenciasResponse,
  TrabajadorBajaResponse,
  TrabajadorPayload,
  TrabajadorMutacionResponse
} from '@/types/trabajador'

export interface TrabajadorFiltros {
  buscar?: string
  categoria_id?: number | null
  turno_id?: number | null
  activo?: number | null
  page?: number
  per_page?: number
}

export const trabajadorService = {
  async listar(filtros: TrabajadorFiltros = {}): Promise<TrabajadorListResponse> {
    const params: Record<string, unknown> = {
      page: filtros.page ?? 1,
      per_page: filtros.per_page ?? 25
    }
    if (filtros.buscar) params.buscar = filtros.buscar
    if (filtros.categoria_id != null) params.categoria_id = filtros.categoria_id
    if (filtros.turno_id != null) params.turno_id = filtros.turno_id
    if (filtros.activo != null) params.activo = filtros.activo
    const { data } = await api.get('/trabajadores', { params })
    return data
  },

  async crear(payload: TrabajadorPayload): Promise<TrabajadorMutacionResponse> {
    const { data } = await api.post('/trabajadores', payload)
    return data
  },

  async actualizar(id: number, payload: TrabajadorPayload): Promise<TrabajadorMutacionResponse> {
    const { data } = await api.put(`/trabajadores/${id}`, payload)
    return data
  },

  async getDetalle(id: number): Promise<TrabajadorDetalle> {
    const { data } = await api.get(`/trabajadores/${id}`)
    return data
  },

  async getAsistencia(id: number, page = 1, per_page = 25): Promise<TrabajadorAsistenciaResponse> {
    const { data } = await api.get(`/trabajadores/${id}/asistencia`, {
      params: { page, per_page }
    })
    return data
  },

  async getIncidencias(
    id: number,
    page = 1,
    per_page = 25
  ): Promise<TrabajadorIncidenciasResponse> {
    const { data } = await api.get(`/trabajadores/${id}/incidencias`, {
      params: { page, per_page }
    })
    return data
  },

  async darDeBaja(id: number): Promise<TrabajadorBajaResponse> {
    const { data } = await api.delete(`/trabajadores/${id}`)
    return data
  }
}
