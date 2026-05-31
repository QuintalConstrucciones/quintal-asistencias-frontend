import api from '@/services/api'
import type { Categoria, CategoriaFormData } from '@/types/configuracion'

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
