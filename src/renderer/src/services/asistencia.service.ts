import api from '@/services/api'
import type { AsistenciaDiariaResponse } from '@/types/asistencia'

export interface AsistenciaDiariaFiltros {
  fecha?: string
  estado?: string
  categoria?: string
  buscar?: string
  page?: number
  per_page?: number
}

export const asistenciaService = {
  async getDiaria(filtros: AsistenciaDiariaFiltros = {}): Promise<AsistenciaDiariaResponse> {
    const params: Record<string, unknown> = {
      page: filtros.page ?? 1,
      per_page: filtros.per_page ?? 100
    }
    if (filtros.fecha) params.fecha = filtros.fecha
    if (filtros.estado && filtros.estado !== 'todos') params.estado = filtros.estado
    if (filtros.categoria && filtros.categoria !== 'todas') params.categoria = filtros.categoria
    if (filtros.buscar) params.buscar = filtros.buscar
    const { data } = await api.get('/asistencia/diaria', { params })
    return data
  }
}
