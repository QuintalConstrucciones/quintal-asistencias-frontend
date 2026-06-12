import { useState, useEffect } from 'react'
import { User, Mail, Shield, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { authService } from '@/services/auth.service'
import type { PerfilData } from '@/services/auth.service'

export default function Perfil() {
  const [perfil, setPerfil] = useState<PerfilData | null>(null)
  const [loadingPerfil, setLoadingPerfil] = useState(true)

  const [passwordActual, setPasswordActual] = useState('')
  const [nuevaPassword, setNuevaPassword] = useState('')
  const [confirmarPassword, setConfirmarPassword] = useState('')

  const [showActual, setShowActual] = useState(false)
  const [showNueva, setShowNueva] = useState(false)
  const [showConfirmar, setShowConfirmar] = useState(false)

  const [loadingGuardar, setLoadingGuardar] = useState(false)
  const [error, setError] = useState('')
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [exito, setExito] = useState(false)

  useEffect(() => {
    authService
      .getMe()
      .then(setPerfil)
      .catch(() => {})
      .finally(() => setLoadingPerfil(false))
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!passwordActual || !nuevaPassword || !confirmarPassword) {
      setError('Todos los campos son obligatorios.')
      return
    }
    if (nuevaPassword !== confirmarPassword) {
      setError('La nueva contraseña y su confirmación no coinciden.')
      return
    }
    if (nuevaPassword.length < 6) {
      setError('La nueva contraseña debe tener al menos 6 caracteres.')
      return
    }

    setShowConfirmModal(true)
  }

  const handleConfirmarCambio = async () => {
    setShowConfirmModal(false)
    setLoadingGuardar(true)
    setError('')
    try {
      await authService.cambiarPassword(passwordActual, nuevaPassword, confirmarPassword)
      setExito(true)
      setPasswordActual('')
      setNuevaPassword('')
      setConfirmarPassword('')
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Error al cambiar la contraseña.'
      setError(msg)
    } finally {
      setLoadingGuardar(false)
    }
  }

  const initials = perfil?.nombre
    ? perfil.nombre
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : '?'

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Perfil */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">Mi perfil</h2>
          <p className="text-xs text-gray-500 mt-0.5">Información de tu cuenta de administrador</p>
        </div>

        {loadingPerfil ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">Cargando...</div>
        ) : (
          <div className="px-6 py-5 space-y-4">
            {/* Avatar */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#C2703E]/15 text-[#C2703E] flex items-center justify-center text-lg font-bold shrink-0">
                {initials}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{perfil?.nombre}</p>
                <span className="inline-block mt-0.5 text-[11px] font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {perfil?.rol}
                </span>
              </div>
            </div>

            {/* Datos */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <User size={15} className="text-gray-400 shrink-0" />
                <span>{perfil?.nombre}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <Mail size={15} className="text-gray-400 shrink-0" />
                <span>{perfil?.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <Shield size={15} className="text-gray-400 shrink-0" />
                <span>{perfil?.rol}</span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Cambiar contraseña */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">Cambiar contraseña</h2>
          <p className="text-xs text-gray-500 mt-0.5">Ingresa tu contraseña actual y la nueva</p>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Éxito */}
          {exito && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
              <CheckCircle size={15} className="shrink-0" />
              Contraseña actualizada correctamente.
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <PasswordField
            label="Contraseña actual"
            value={passwordActual}
            onChange={setPasswordActual}
            show={showActual}
            onToggle={() => setShowActual((v) => !v)}
          />
          <PasswordField
            label="Nueva contraseña"
            value={nuevaPassword}
            onChange={setNuevaPassword}
            show={showNueva}
            onToggle={() => setShowNueva((v) => !v)}
          />
          <PasswordField
            label="Repetir nueva contraseña"
            value={confirmarPassword}
            onChange={setConfirmarPassword}
            show={showConfirmar}
            onToggle={() => setShowConfirmar((v) => !v)}
          />

          <div className="pt-1">
            <button
              type="submit"
              disabled={loadingGuardar}
              className="flex items-center gap-2 bg-quintal hover:bg-quintal-dark disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <Lock size={14} />
              {loadingGuardar ? 'Guardando...' : 'Cambiar contraseña'}
            </button>
          </div>
        </form>
      </div>

      {/* Modal de confirmación (RF-06) */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                <Lock size={18} className="text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">¿Cambiar contraseña?</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Esta acción actualizará tu contraseña de acceso al sistema.
                </p>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmarCambio}
                className="px-4 py-2 text-sm font-medium bg-quintal hover:bg-quintal-dark text-white rounded-lg transition-colors cursor-pointer"
              >
                Confirmar cambio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function PasswordField({
  label,
  value,
  onChange,
  show,
  onToggle,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  show: boolean
  onToggle: () => void
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-gray-700">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 pr-9 focus:outline-none focus:ring-2 focus:ring-quintal/40 focus:border-quintal"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  )
}
