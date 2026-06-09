import api from '@/services/api'
import type { ImportacionHistorialResponse, ImportacionDetalle } from '@/types/importacion'

export const importacionService = {
  async getHistorial(): Promise<ImportacionHistorialResponse> {
    const { data } = await api.get('/importacion/historial')
    return data
  },

  async getDetalle(id: number): Promise<ImportacionDetalle> {
    const { data } = await api.get(`/importacion/${id}`)
    return data
  }
}
