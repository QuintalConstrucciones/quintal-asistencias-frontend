import api from '@/services/api'
import type {
  ImportacionHistorialResponse,
  ImportacionDetalle,
  ImportacionResultado,
  IgnorarNoRegistradoResponse
} from '@/types/importacion'

export const importacionService = {
  async subirTxt(archivo: File): Promise<ImportacionResultado> {
    const formData = new FormData()
    formData.append('archivo', archivo)
    const { data } = await api.post('/importacion/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return data
  },

  async ignorarNoRegistrado(
    importacionId: number,
    numeroEmpleadoRaw: string
  ): Promise<IgnorarNoRegistradoResponse> {
    const { data } = await api.post(`/importacion/${importacionId}/no-registrados/ignorar`, {
      numero_empleado_raw: numeroEmpleadoRaw
    })
    return data
  },

  async getHistorial(): Promise<ImportacionHistorialResponse> {
    const { data } = await api.get('/importacion/historial')
    return data
  },

  async getDetalle(id: number): Promise<ImportacionDetalle> {
    const { data } = await api.get(`/importacion/${id}`)
    return data
  }
}
