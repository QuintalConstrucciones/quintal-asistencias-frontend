import { createContext, useContext } from 'react'
import type { FormatoExport } from '@/types/reporte'

export type Exporter = (formato: FormatoExport) => Promise<void> | void

interface ReportesCtx {
  registrarExport: (fn: Exporter | null) => void
}

export const ReportesContext = createContext<ReportesCtx | null>(null)

/** Permite a cada pestaña registrar la función que exporta su reporte activo. */
export function useRegistrarExport(): (fn: Exporter | null) => void {
  const ctx = useContext(ReportesContext)
  if (!ctx) throw new Error('useRegistrarExport debe usarse dentro de ReportesLayout')
  return ctx.registrarExport
}
