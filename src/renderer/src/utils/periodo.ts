const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

function lunesDeLaSemana(d: Date): Date {
  const date = new Date(d)
  const dia = (date.getDay() + 6) % 7 // Lunes=0 ... Domingo=6
  date.setDate(date.getDate() - dia)
  date.setHours(0, 0, 0, 0)
  return date
}

/** Número de semana ISO 8601 (1-53). */
function semanaISO(d: Date): number {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const diaNum = (date.getUTCDay() + 6) % 7
  date.setUTCDate(date.getUTCDate() - diaNum + 3) // jueves de esta semana
  const primerJueves = new Date(Date.UTC(date.getUTCFullYear(), 0, 4))
  const diff = date.getTime() - primerJueves.getTime()
  return 1 + Math.round(diff / (7 * 86400000))
}

function ymd(d: Date): string {
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

/** Lunes (inicio) y jueves (fin) de la semana actual, en formato YYYY-MM-DD. */
export function semanaActualInicioFin(): { inicio: string; fin: string } {
  const lunes = lunesDeLaSemana(new Date())
  const jueves = new Date(lunes)
  jueves.setDate(lunes.getDate() + 3)
  return { inicio: ymd(lunes), fin: ymd(jueves) }
}

/** Fecha máxima de fin (inicio + 6 días) para acotar el rango a una semana. */
export function maxFinSemana(inicio: string): string {
  const d = new Date(`${inicio}T00:00:00`)
  d.setDate(d.getDate() + 6)
  return ymd(d)
}

/** Devuelve la semana ISO y el rango Lunes–Domingo del período de la fecha dada. */
export function infoPeriodo(d: Date = new Date()): { semana: number; rango: string } {
  const lunes = lunesDeLaSemana(d)
  const domingo = new Date(lunes)
  domingo.setDate(lunes.getDate() + 6)

  const anio = domingo.getFullYear()
  const rango =
    lunes.getMonth() === domingo.getMonth()
      ? `${lunes.getDate()}-${domingo.getDate()} ${MESES[domingo.getMonth()]} ${anio}`
      : `${lunes.getDate()} ${MESES[lunes.getMonth()]} - ${domingo.getDate()} ${MESES[domingo.getMonth()]} ${anio}`

  return { semana: semanaISO(d), rango }
}
