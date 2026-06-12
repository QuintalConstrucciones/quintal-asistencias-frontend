import { useState, useCallback } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { FileSpreadsheet, FileText } from 'lucide-react'
import type { FormatoExport } from '@/types/reporte'
import { ReportesContext, type Exporter } from '@/pages/reportes/reportesContext'

const tabs = [
  { label: 'Reporte del día', path: '/reportes' },
  { label: 'Reporte semanal', path: '/reportes/semanal' },
  { label: 'Reporte de actividades', path: '/reportes/actividades' }
]

export default function ReportesLayout() {
  const [exporter, setExporter] = useState<Exporter | null>(null)
  const [exportando, setExportando] = useState<FormatoExport | null>(null)

  const registrarExport = useCallback((fn: Exporter | null) => setExporter(() => fn), [])

  async function exportar(formato: FormatoExport): Promise<void> {
    if (!exporter || exportando) return
    setExportando(formato)
    try {
      await exporter(formato)
    } catch {
      // El error de descarga se ignora silenciosamente; la pestaña puede manejarlo.
    } finally {
      setExportando(null)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Análisis de ausentismo, asistencia y actividad operativa
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => void exportar('excel')}
            disabled={!exporter || exportando !== null}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileSpreadsheet size={15} />
            {exportando === 'excel' ? 'Exportando...' : 'Exportar Excel'}
          </button>
          <button
            onClick={() => void exportar('pdf')}
            disabled={!exporter || exportando !== null}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileText size={15} />
            {exportando === 'pdf' ? 'Exportando...' : 'Exportar PDF'}
          </button>
        </div>
      </div>

      <div className="flex gap-6 border-b border-gray-200 mb-5">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            end={tab.path === '/reportes'}
            className={({ isActive }) =>
              `pb-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-quintal text-quintal'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        <ReportesContext.Provider value={{ registrarExport }}>
          <Outlet />
        </ReportesContext.Provider>
      </div>
    </div>
  )
}
