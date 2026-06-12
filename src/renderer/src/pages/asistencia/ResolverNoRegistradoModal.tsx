import { useState, useMemo } from 'react'
import { AlertTriangle, UserPlus, Ban, X } from 'lucide-react'
import { importacionService } from '@/services/importacion.service'
import type { NoRegistradoItem, RegistroRawItem } from '@/types/importacion'
import { formatFechaHora } from '@/utils/importacion'

interface Props {
  importacionId: number
  item: NoRegistradoItem
  registros: RegistroRawItem[]
  onClose: () => void
  onIgnorado: (numeroEmpleadoRaw: string) => void
  onRegistrar: (numeroEmpleadoRaw: string, nombre: string | null) => void
}

export default function ResolverNoRegistradoModal({
  importacionId,
  item,
  registros,
  onClose,
  onIgnorado,
  onRegistrar
}: Props) {
  const [decision, setDecision] = useState<'registrar' | 'descartar' | null>(null)
  const [aplicando, setAplicando] = useState(false)
  const [error, setError] = useState('')

  const checadas = useMemo(
    () =>
      registros.filter(
        (r) =>
          r.numero_empleado_raw === item.numero_empleado_raw &&
          r.resultado === 'empleado_no_encontrado'
      ),
    [registros, item.numero_empleado_raw]
  )

  const entrada = checadas.find((r) => r.evento === 'IN') ?? checadas[0]

  async function aplicar(): Promise<void> {
    if (!decision) return
    if (decision === 'registrar') {
      onRegistrar(item.numero_empleado_raw, item.nombre_raw)
      return
    }
    setAplicando(true)
    setError('')
    try {
      await importacionService.ignorarNoRegistrado(importacionId, item.numero_empleado_raw)
      onIgnorado(item.numero_empleado_raw)
    } catch {
      setError('No se pudo descartar las checadas. Inténtalo de nuevo.')
      setAplicando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">
            ID no registrado: #{item.numero_empleado_raw}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-4">
          <div className="flex gap-2 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
            <AlertTriangle size={15} className="text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <p className="font-semibold">
                Este ID aparece {checadas.length} {checadas.length === 1 ? 'vez' : 'veces'} en el
                archivo
              </p>
              <p className="text-amber-800 mt-0.5">
                El nombre tal como viene del checador es{' '}
                <span className="font-semibold">{item.nombre_raw ?? 'desconocido'}</span>
                {entrada && (
                  <>
                    {' '}
                    con checada de entrada el{' '}
                    <span className="font-mono">{formatFechaHora(entrada.fecha_hora)}</span>.
                  </>
                )}
              </p>
            </div>
          </div>

          <label
            className={`flex gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors ${
              decision === 'registrar'
                ? 'border-quintal bg-quintal-light'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <input
              type="radio"
              name="decision"
              className="mt-1 accent-quintal"
              checked={decision === 'registrar'}
              onChange={() => setDecision('registrar')}
            />
            <div className="text-sm">
              <p className="font-semibold text-gray-900 flex items-center gap-1.5">
                <UserPlus size={14} className="text-gray-500" />
                Registrar como nuevo trabajador
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Te llevará al formulario de alta con el ID #{item.numero_empleado_raw} prellenado.
                Al guardar, podrás volver a esta pantalla para resolver los IDs restantes.
              </p>
            </div>
          </label>

          <label
            className={`flex gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors ${
              decision === 'descartar'
                ? 'border-quintal bg-quintal-light'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <input
              type="radio"
              name="decision"
              className="mt-1 accent-quintal"
              checked={decision === 'descartar'}
              onChange={() => setDecision('descartar')}
            />
            <div className="text-sm">
              <p className="font-semibold text-gray-900 flex items-center gap-1.5">
                <Ban size={14} className="text-gray-500" />
                Descartar las checadas de este ID
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Las {checadas.length} {checadas.length === 1 ? 'checada' : 'checadas'} se omiten del
                procesamiento. El descarte queda registrado en la bitácora.
              </p>
            </div>
          </label>

          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            disabled={aplicando}
            className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={() => void aplicar()}
            disabled={!decision || aplicando}
            className="px-4 py-2 text-sm font-medium text-white bg-quintal rounded-lg hover:bg-quintal-dark transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {aplicando ? 'Aplicando...' : 'Aplicar decisión'}
          </button>
        </div>
      </div>
    </div>
  )
}
