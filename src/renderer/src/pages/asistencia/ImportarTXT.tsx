import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Loader2, CheckCircle2, Clock, AlertTriangle, Timer } from 'lucide-react'
import { importacionService } from '@/services/importacion.service'
import type { ImportacionResultado, NoRegistradoItem } from '@/types/importacion'
import { StatCard, RegistrosTabla } from '@/pages/asistencia/ResultadoImportacion'
import ResolverNoRegistradoModal from '@/pages/asistencia/ResolverNoRegistradoModal'

type Fase = 'idle' | 'seleccionado' | 'procesando' | 'resultado'

function formatTamano(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(0)} KB`
  return `${(kb / 1024).toFixed(1)} MB`
}

export default function ImportarTXT() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)

  const [fase, setFase] = useState<Fase>('idle')
  const [archivo, setArchivo] = useState<File | null>(null)
  const [lineas, setLineas] = useState<number | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')

  const [resultado, setResultado] = useState<ImportacionResultado | null>(null)
  const [pendientes, setPendientes] = useState<NoRegistradoItem[]>([])
  const [resolviendo, setResolviendo] = useState<NoRegistradoItem | null>(null)

  // ─── Selección de archivo ───────────────────────────────────────────────
  async function seleccionarArchivo(file: File): Promise<void> {
    setError('')
    if (!file.name.toLowerCase().endsWith('.txt')) {
      setError('Solo se aceptan archivos .txt generados por el reloj TIMEWORK A6W.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('El archivo supera el límite de 10 MB.')
      return
    }
    try {
      const texto = await file.text()
      const numLineas = texto.split('\n').filter((l) => l.trim() !== '').length
      setLineas(numLineas)
    } catch {
      setLineas(null)
    }
    setArchivo(file)
    setFase('seleccionado')
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>): void {
    const file = e.target.files?.[0]
    if (file) void seleccionarArchivo(file)
    e.target.value = ''
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>): void {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files?.[0]
    if (file) void seleccionarArchivo(file)
  }

  // ─── Confirmar importación ──────────────────────────────────────────────
  async function confirmarImportacion(): Promise<void> {
    if (!archivo) return
    setFase('procesando')
    setError('')
    try {
      const res = await importacionService.subirTxt(archivo)
      setResultado(res)
      setPendientes(res.no_registrados_detalle)
      setFase('resultado')
    } catch {
      setError('Ocurrió un error al procesar el archivo. Inténtalo de nuevo.')
      setFase('seleccionado')
    }
  }

  function reiniciar(): void {
    setFase('idle')
    setArchivo(null)
    setLineas(null)
    setResultado(null)
    setPendientes([])
    setError('')
  }

  // ─── Resolver IDs no registrados ────────────────────────────────────────
  function onIgnorado(numeroEmpleadoRaw: string): void {
    setPendientes((prev) => prev.filter((p) => p.numero_empleado_raw !== numeroEmpleadoRaw))
    setResultado((prev) =>
      prev
        ? {
            ...prev,
            registros: prev.registros.map((r) =>
              r.numero_empleado_raw === numeroEmpleadoRaw &&
              r.resultado === 'empleado_no_encontrado'
                ? { ...r, resultado: 'ignorado' }
                : r
            )
          }
        : prev
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {(fase === 'idle' || fase === 'seleccionado' || fase === 'procesando') && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <input
            ref={inputRef}
            type="file"
            accept=".txt"
            className="hidden"
            onChange={onInputChange}
          />

          {/* Zona de carga */}
          {fase === 'idle' && (
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDragActive(true)
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              className={`flex flex-col items-center justify-center text-center gap-3 rounded-xl border-2 border-dashed px-6 py-14 cursor-pointer transition-colors ${
                dragActive
                  ? 'border-quintal bg-quintal-light'
                  : 'border-gray-300 hover:border-quintal hover:bg-gray-50'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                <Upload size={20} className="text-gray-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Arrastra el archivo .TXT aquí o haz clic para seleccionar
                </p>
                <p className="text-xs text-quintal mt-1">
                  Generado por el checador TIMEWORK A6W · máx 10 MB
                </p>
              </div>
            </div>
          )}

          {/* Archivo seleccionado */}
          {fase === 'seleccionado' && archivo && (
            <div className="flex flex-col items-center justify-center text-center gap-4 rounded-xl border-2 border-dashed border-gray-300 px-6 py-12">
              <div className="w-12 h-12 rounded-full bg-quintal-light flex items-center justify-center">
                <Upload size={20} className="text-quintal" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">Archivo listo para importar</p>
                <p className="text-xs text-gray-500 mt-1 font-mono">
                  {archivo.name} · {formatTamano(archivo.size)}
                  {lineas != null && ` · ${lineas} líneas`}
                </p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <button
                  onClick={reiniciar}
                  className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => void confirmarImportacion()}
                  className="px-4 py-2 text-sm font-medium text-white bg-quintal rounded-lg hover:bg-quintal-dark transition-colors cursor-pointer"
                >
                  Confirmar importación
                </button>
              </div>
            </div>
          )}

          {/* Procesando */}
          {fase === 'procesando' && archivo && (
            <div className="flex flex-col items-center justify-center text-center gap-4 px-6 py-12">
              <div className="w-12 h-12 rounded-full bg-quintal-light flex items-center justify-center">
                <Loader2 size={22} className="text-quintal animate-spin" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">Procesando y guardando...</p>
                <p className="text-xs text-gray-500 mt-1 font-mono">
                  {archivo.name} · {formatTamano(archivo.size)}
                  {lineas != null && ` · ${lineas} líneas`}
                </p>
              </div>
              <div className="w-full max-w-md h-1 rounded-full bg-gray-100 overflow-hidden">
                <div className="h-full w-1/2 bg-quintal animate-pulse" />
              </div>
            </div>
          )}

          {/* Explicación */}
          {fase === 'idle' && (
            <div className="mt-4 flex gap-2 rounded-lg bg-blue-50 border border-blue-100 px-4 py-3">
              <AlertTriangle size={15} className="text-blue-500 shrink-0 mt-0.5" />
              <div className="text-xs text-blue-900">
                <p className="font-semibold">Cómo funciona la importación</p>
                <p className="text-blue-800 mt-0.5">
                  Al confirmar, el sistema procesa y guarda cada registro: descarta duplicados
                  (una entrada y una salida por trabajador por día), clasifica cada registro como
                  puntual / retardo / falta y alerta sobre IDs no registrados. Si reimportas el
                  mismo archivo, solo se procesan los registros nuevos.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Resultado ─────────────────────────────────────────────────── */}
      {fase === 'resultado' && resultado && (
        <ResultadoVista
          resultado={resultado}
          pendientes={pendientes}
          onResolver={(item) => setResolviendo(item)}
          onNuevaImportacion={reiniciar}
        />
      )}

      {/* ─── Modal resolver ID no registrado ───────────────────────────── */}
      {resolviendo && resultado && (
        <ResolverNoRegistradoModal
          importacionId={resultado.importacion_id}
          item={resolviendo}
          registros={resultado.registros}
          onClose={() => setResolviendo(null)}
          onIgnorado={(numero) => {
            onIgnorado(numero)
            setResolviendo(null)
          }}
          onRegistrar={(numero, nombre) => {
            navigate('/trabajadores/nuevo', {
              state: {
                altaPrefill: { numero_empleado: numero, nombre_raw: nombre },
                importacion_id: resultado.importacion_id
              }
            })
          }}
        />
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────
// Vista de resultado
// ─────────────────────────────────────────────────────────────────────────
interface ResultadoVistaProps {
  resultado: ImportacionResultado
  pendientes: NoRegistradoItem[]
  onResolver: (item: NoRegistradoItem) => void
  onNuevaImportacion: () => void
}

function ResultadoVista({
  resultado,
  pendientes,
  onResolver,
  onNuevaImportacion
}: ResultadoVistaProps) {
  const iconProps = { size: 15, className: 'text-gray-400' }
  const hayPendientes = pendientes.length > 0
  const primero = pendientes[0]

  return (
    <div className="flex flex-col gap-5">
      {/* Cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          icon={<CheckCircle2 {...iconProps} />}
          label="Procesados"
          value={resultado.procesados}
          sub="registros válidos guardados"
          highlight="green"
        />
        <StatCard
          icon={<Clock {...iconProps} />}
          label="Duplicados descartados"
          value={resultado.duplicados_descartados}
          sub="menos de 30s de diferencia"
          highlight="amber"
        />
        <StatCard
          icon={<AlertTriangle {...iconProps} />}
          label="IDs no registrados"
          value={pendientes.length}
          sub={hayPendientes ? 'requieren tu decisión' : 'todo resuelto'}
          highlight={hayPendientes ? 'red' : 'default'}
          redBorder={hayPendientes}
        />
        <StatCard
          icon={<Timer {...iconProps} />}
          label="Tiempo de proceso"
          value={`${resultado.tiempo_proceso}s`}
          sub="RNF-3 cumplido"
        />
      </div>

      {/* Alerta de IDs no registrados */}
      {hayPendientes && primero && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
          <AlertTriangle size={18} className="text-red-500 shrink-0" />
          <div className="flex-1 text-sm">
            <p className="font-semibold text-red-800">
              {pendientes.length === 1
                ? '1 ID no registrado en el sistema'
                : `${pendientes.length} IDs no registrados en el sistema`}
            </p>
            <p className="text-red-700 text-xs mt-0.5">
              {pendientes.length === 1 ? (
                <>
                  El archivo contiene un identificador (#{primero.numero_empleado_raw}
                  {primero.nombre_raw ? ` — ${primero.nombre_raw}` : ''}) que no corresponde a
                  ningún trabajador activo. Decide si lo registras o descartas sus checadas.
                </>
              ) : (
                'El archivo contiene identificadores que no corresponden a ningún trabajador activo. Decide si los registras o descartas sus checadas.'
              )}
            </p>
          </div>
          <button
            onClick={() => onResolver(primero)}
            className="px-4 py-2 text-sm font-medium text-white bg-quintal rounded-lg hover:bg-quintal-dark transition-colors cursor-pointer shrink-0"
          >
            Resolver ahora
          </button>
        </div>
      )}

      {/* Tabla */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Resultado del procesamiento</h2>
            <p className="text-xs text-gray-400 mt-0.5">Registros guardados automáticamente</p>
          </div>
          <button
            onClick={onNuevaImportacion}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <Upload size={14} />
            Nueva importación
          </button>
        </div>

        <RegistrosTabla registros={resultado.registros} />
      </div>
    </div>
  )
}

