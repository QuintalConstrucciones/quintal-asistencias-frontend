import { useState, useEffect, useCallback } from 'react'
import { reporteService } from '@/services/reporte.service'
import {
  BADGE_STYLES,
  BADGE_LABELS,
  BADGE_ORDEN,
  type ReporteSemanalResponse,
  type FormatoExport
} from '@/types/reporte'
import { semanaActualInicioFin, maxFinSemana } from '@/utils/periodo'
import { useRegistrarExport } from '@/pages/reportes/reportesContext'

export default function ReporteSemanal() {
  const semana = semanaActualInicioFin()
  const [inicio, setInicio] = useState(semana.inicio)
  const [fin, setFin] = useState(semana.fin)

  const [reporte, setReporte] = useState<ReporteSemanalResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const registrarExport = useRegistrarExport()

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setReporte(await reporteService.getSemanal(inicio, fin))
    } catch {
      setError('Error al cargar el reporte semanal')
    } finally {
      setLoading(false)
    }
  }, [inicio, fin])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  const exportar = useCallback(
    (formato: FormatoExport) => reporteService.exportarSemanal(formato, inicio, fin),
    [inicio, fin]
  )
  useEffect(() => {
    registrarExport(exportar)
    return () => registrarExport(null)
  }, [exportar, registrarExport])

  // Reglas: máximo una semana; fin entre inicio e inicio+6 días.
  function onInicio(v: string): void {
    const max = maxFinSemana(v)
    setInicio(v)
    setFin((prev) => (prev < v ? v : prev > max ? max : prev))
  }
  function onFin(v: string): void {
    const max = maxFinSemana(inicio)
    setFin(v < inicio ? inicio : v > max ? max : v)
  }

  const dias = reporte?.dias ?? []

  const selectCls =
    'text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-quintal/30 focus:border-quintal cursor-pointer bg-white'

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-3">
      {/* Filtros */}
      <div className="bg-white rounded-lg border border-gray-200 p-3 flex flex-col gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <label className="text-sm text-gray-600">Del</label>
          <input
            type="date"
            value={inicio}
            max={fin}
            onChange={(e) => onInicio(e.target.value)}
            className={selectCls}
          />
          <label className="text-sm text-gray-600">al</label>
          <input
            type="date"
            value={fin}
            min={inicio}
            max={maxFinSemana(inicio)}
            onChange={(e) => onFin(e.target.value)}
            className={selectCls}
          />
          <span className="text-xs text-gray-400">Máximo una semana (7 días)</span>
        </div>

        {/* Simbología */}
        <div className="flex items-center gap-3 flex-wrap text-xs text-gray-500">
          <span className="font-medium text-gray-600">Simbología:</span>
          {BADGE_ORDEN.map((b) => (
            <span key={b} className="inline-flex items-center gap-1">
              <span
                className={`inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold ${BADGE_STYLES[b]}`}
              >
                {b}
              </span>
              {BADGE_LABELS[b]}
            </span>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Tabla */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden flex-1 flex flex-col min-h-0">
        <div className="overflow-auto flex-1">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0">
              <tr className="border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Núm.
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Trabajador
                </th>
                <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-3">
                  Categoría
                </th>
                {dias.map((d) => (
                  <th
                    key={d.fecha}
                    className="text-center text-xs font-semibold text-gray-600 uppercase tracking-wider px-2 py-3"
                  >
                    {d.etiqueta}
                  </th>
                ))}
                <th className="text-center text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 py-3">
                  Días trab.
                </th>
                <th className="text-center text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 py-3">
                  Retardos
                </th>
                <th className="text-center text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 py-3">
                  Faltas
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6 + dias.length}
                    className="px-4 py-12 text-center text-sm text-gray-500"
                  >
                    Cargando...
                  </td>
                </tr>
              ) : !reporte || reporte.data.length === 0 ? (
                <tr>
                  <td
                    colSpan={6 + dias.length}
                    className="px-4 py-12 text-center text-sm text-gray-500"
                  >
                    Sin datos para el período seleccionado
                  </td>
                </tr>
              ) : (
                reporte.data.map((r) => (
                  <tr
                    key={r.numero_empleado}
                    className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm font-medium text-quintal">
                      {r.numero_empleado}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">{r.nombre}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded border border-gray-300 text-gray-600 bg-white">
                        {r.categoria}
                      </span>
                    </td>
                    {r.badges.map((b, idx) => (
                      <td key={idx} className="px-2 py-3 text-center">
                        {b ? (
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded text-[11px] font-bold ${
                              BADGE_STYLES[b] ?? 'bg-gray-100 text-gray-500'
                            }`}
                          >
                            {b}
                          </span>
                        ) : (
                          <span className="text-gray-300">·</span>
                        )}
                      </td>
                    ))}
                    <td className="px-3 py-3 text-center text-sm font-semibold text-gray-800 tabular-nums">
                      {r.dias_trabajados}
                    </td>
                    <td className="px-3 py-3 text-center text-sm tabular-nums">
                      {r.retardos > 0 ? (
                        <span className="font-semibold text-amber-600">{r.retardos}</span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center text-sm tabular-nums">
                      {r.faltas > 0 ? (
                        <span className="font-semibold text-red-600">{r.faltas}</span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && reporte && reporte.data.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-200 bg-white text-sm text-gray-600">
            {reporte.total} trabajadores · {reporte.fecha_inicio} a {reporte.fecha_fin}
          </div>
        )}
      </div>
    </div>
  )
}
