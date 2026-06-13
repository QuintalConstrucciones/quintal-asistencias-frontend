import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { importacionService } from '@/services/importacion.service'
import type { ImportacionHistorialItem } from '@/types/importacion'

export default function Historial() {
  const navigate = useNavigate()
  const location = useLocation()
  const [items, setItems] = useState<ImportacionHistorialItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    importacionService
      .getHistorial()
      .then(({ data }) => setItems(data))
      .catch(() => setError('Error al cargar el historial de importaciones'))
      .finally(() => setLoading(false))
  }, [location.key])

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {error && (
        <div className="mx-4 mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="px-4 py-12 text-center text-sm text-gray-500">Cargando...</div>
      ) : (
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr className="border-b border-gray-200">
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-5 py-3">
                Fecha importación
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-5 py-3">
                Archivo (Ruta)
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-5 py-3">
                Importado por
              </th>
              <th className="text-right text-xs font-semibold text-gray-600 uppercase tracking-wider px-5 py-3">
                Procesados
              </th>
              <th className="text-right text-xs font-semibold text-gray-600 uppercase tracking-wider px-5 py-3">
                IDs no registrados
              </th>
              <th className="px-5 py-3 w-12" />
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-sm text-gray-500">
                  Sin importaciones registradas
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors"
                >
                  <td className="px-5 py-3.5 text-sm text-gray-700 tabular-nums">
                    {item.fecha_importacion}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => navigate(`/asistencia/historial/${item.id}`)}
                      className="text-sm text-quintal hover:underline font-medium cursor-pointer"
                    >
                      {item.ruta}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-700">{item.importado_por}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-green-600 text-right tabular-nums">
                    {item.registros_procesados}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums">
                    {item.ids_no_registrados > 0 ? (
                      <span className="text-sm font-semibold text-red-600">{item.ids_no_registrados}</span>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => navigate(`/asistencia/historial/${item.id}`)}
                      className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                      title="Ver detalle"
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}
