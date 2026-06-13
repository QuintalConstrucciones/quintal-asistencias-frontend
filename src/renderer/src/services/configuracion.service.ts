import api from '@/services/api'
import type { Categoria, CategoriaFormData } from '@/types/configuracion'
import type { Turno, TurnoFormData } from '@/types/configuracion'

export const categoriaService = {
  async listar(): Promise<{ total: number; data: Categoria[] }> {
    const { data } = await api.get('/categorias')
    return data
  },

  async crear(form: CategoriaFormData): Promise<void> {
    await api.post('/categorias', form)
  },

  async actualizar(id: number, form: CategoriaFormData): Promise<void> {
    await api.patch(`/categorias/${id}`, form)
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/categorias/${id}`)
  }
}

export const turnoService = {
  async listar(
    opts: { incluirDescanso?: boolean } = {}
  ): Promise<{ total: number; data: Turno[] }> {
    const params: Record<string, unknown> = {}
    if (opts.incluirDescanso === false) params.incluir_descanso = false
    const { data } = await api.get('/turnos', { params })
    return data
  },

  async crear(form: TurnoFormData): Promise<void> {
    await api.post('/turnos', form)
  },

  async actualizar(id: number, form: TurnoFormData): Promise<void> {
    await api.patch(`/turnos/${id}`, form)
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/turnos/${id}`)
  }
}
