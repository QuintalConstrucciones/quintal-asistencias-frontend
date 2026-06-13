import api from '@/services/api'
import type { AuthResponse } from '@/types/importacion'

export interface PerfilData {
  id: number
  nombre: string
  email: string
  rol: string
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post('/auth/login', { email, password })
    return data
  },

  async logout(): Promise<void> {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
  },

  async getMe(): Promise<PerfilData> {
    const { data } = await api.get('/auth/me')
    return data
  },

  async cambiarPassword(passwordActual: string, nuevaPassword: string, confirmarPassword: string): Promise<void> {
    await api.put('/auth/me/password', {
      password_actual: passwordActual,
      nueva_password: nuevaPassword,
      confirmar_password: confirmarPassword,
    })
  }
}
