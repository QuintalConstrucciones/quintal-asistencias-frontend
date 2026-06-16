import api from '@/services/api'
import type { ReporteSemanalResponse, ReporteDiarioResponse, FormatoExport } from '@/types/reporte'

const EXT: Record<FormatoExport, string> = { pdf: 'pdf', excel: 'xlsx' }

async function descargar(
  url: string,
  params: Record<string, unknown>,
  nombreBase: string,
  formato: FormatoExport
): Promise<void> {
  const { data } = await api.get(url, {
    params: { ...params, formato },
    responseType: 'blob'
  })
  const blobUrl = URL.createObjectURL(data as Blob)
  const link = document.createElement('a')
  link.href = blobUrl
  link.download = `${nombreBase}.${EXT[formato]}`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(blobUrl)
}

export const reporteService = {
  async getSemanal(fechaInicio: string, fechaFin: string): Promise<ReporteSemanalResponse> {
    const { data } = await api.get('/reportes/semanal', {
      params: { fecha_inicio: fechaInicio, fecha_fin: fechaFin }
    })
    return data
  },

  async getDiario(
    fecha: string,
    categoria: string,
    page: number,
    perPage: number
  ): Promise<ReporteDiarioResponse> {
    const { data } = await api.get('/reportes/diario', {
      params: { fecha, categoria, page, per_page: perPage }
    })
    return data
  },

  exportarSemanal(formato: FormatoExport, fechaInicio: string, fechaFin: string): Promise<void> {
    return descargar(
      '/reportes/semanal/export',
      { fecha_inicio: fechaInicio, fecha_fin: fechaFin },
      `reporte_semanal_${fechaInicio}_${fechaFin}`,
      formato
    )
  },

  exportarDiario(formato: FormatoExport, fecha: string, categoria: string): Promise<void> {
    return descargar(
      '/reportes/diario/export',
      { fecha, categoria },
      `reporte_dia_${fecha}`,
      formato
    )
  },

  exportarActividades(formato: FormatoExport, fecha: string, categoria: string): Promise<void> {
    return descargar(
      '/reportes/actividades/export',
      { fecha, categoria },
      `reporte_actividades_${fecha}`,
      formato
    )
  }
}
