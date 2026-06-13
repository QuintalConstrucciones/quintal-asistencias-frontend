import type { RegistroRawItem } from '@/types/importacion'

export function resultadoDisplay(item: RegistroRawItem): { label: string; className: string } {
  if (item.resultado === 'duplicado') return { label: 'duplicado', className: 'text-gray-400' }
  if (item.resultado === 'ignorado')
    return { label: 'ignorado', className: 'text-gray-400 line-through' }
  if (item.resultado === 'empleado_no_encontrado')
    return { label: 'no registrado', className: 'text-red-500 font-medium' }
  // procesado — mostrar estado de asistencia real
  if (item.tuvo_retardo === 1) return { label: 'retardo', className: 'text-amber-600 font-medium' }
  if (item.asistencia_estado === 'puntual')
    return { label: 'puntual', className: 'text-green-700 font-medium' }
  if (item.asistencia_estado === 'falta')
    return { label: 'falta', className: 'text-red-500 font-medium' }
  if (item.asistencia_estado === 'incompleta')
    return { label: 'incompleta', className: 'text-gray-500' }
  return { label: item.resultado, className: 'text-gray-500' }
}

export function formatFechaHora(raw: string): string {
  const d = new Date(raw)
  if (isNaN(d.getTime())) return raw
  const fecha = d.toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit' })
  const hora = d.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })
  return `${fecha.split('/').reverse().join('-')} ${hora}`
}
