import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Pencil, Calendar, Clock } from 'lucide-react'
import { trabajadorService } from '@/services/trabajador.service'
import DarDeBajaModal from '@/pages/trabajadores/DarDeBajaModal'
import { TIPO_INCIDENCIA_LABELS } from '@/types/incidencia'
import type {
  TrabajadorDetalle,
  TrabajadorAsistenciaItem,
  TrabajadorIncidenciaItem
} from '@/types/trabajador'
import { DIAS_SEMANA } from '@/utils/trabajador'

type Tab = 'general' | 'turnos' | 'asistencia' | 'incidencias'

function calcularEdad(fechaNacimiento: string): number {
  const hoy = new Date()
  const nac = new Date(fechaNacimiento)
  let edad = hoy.getFullYear() - nac.getFullYear()
  const m = hoy.getMonth() - nac.getMonth()
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--
  return edad
}

function iniciales(nombre: string, apellido: string): string {
  return `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase()
}

function estadoAsistenciaLabel(item: TrabajadorAsistenciaItem): {
  label: string
  className: string
} {
  if (item.estado === 'falta') return { label: 'Falta', className: 'bg-red-100 text-red-700' }
  if (item.tuvo_retardo) return { label: 'Retardo', className: 'bg-amber-100 text-amber-700' }
  if (item.estado === 'puntual')
    return { label: 'Puntual', className: 'bg-green-100 text-green-800' }
  if (item.estado === 'incompleta')
    return { label: 'Incompleta', className: 'bg-gray-100 text-gray-600' }
  return { label: item.estado, className: 'bg-gray-100 text-gray-600' }
}

function tipoIncidenciaStyle(tipo: string): string {
  const styles: Record<string, string> = {
    permiso_sin_goce: 'bg-amber-100 text-amber-800',
    incapacidad_imss: 'bg-red-100 text-red-700',
    accidente_trabajo: 'bg-orange-100 text-orange-800',
    justificada: 'bg-blue-100 text-blue-800'
  }
  return styles[tipo] ?? 'bg-gray-100 text-gray-600'
}

export default function DetalleTrabajador() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const trabajadorId = Number(id)

  const [tab, setTab] = useState<Tab>('general')
  const [detalle, setDetalle] = useState<TrabajadorDetalle | null>(null)
  const [loadingDetalle, setLoadingDetalle] = useState(true)
  const [errorDetalle, setErrorDetalle] = useState('')

  const [asistencia, setAsistencia] = useState<TrabajadorAsistenciaItem[]>([])
  const [totalAsistencia, setTotalAsistencia] = useState(0)
  const [pageAsistencia, setPageAsistencia] = useState(1)
  const [loadingAsistencia, setLoadingAsistencia] = useState(false)

  const [incidencias, setIncidencias] = useState<TrabajadorIncidenciaItem[]>([])
  const [totalIncidencias, setTotalIncidencias] = useState(0)
  const [pageIncidencias, setPageIncidencias] = useState(1)
  const [loadingIncidencias, setLoadingIncidencias] = useState(false)

  const [showBajaModal, setShowBajaModal] = useState(false)

  useEffect(() => {
    setLoadingDetalle(true)
    setErrorDetalle('')
    trabajadorService
      .getDetalle(trabajadorId)
      .then((d) => setDetalle(d))
      .catch(() => setErrorDetalle('No se pudo cargar la información del trabajador.'))
      .finally(() => setLoadingDetalle(false))
  }, [trabajadorId])

  useEffect(() => {
    if (tab !== 'asistencia') return
    setLoadingAsistencia(true)
    trabajadorService
      .getAsistencia(trabajadorId, pageAsistencia)
      .then((r) => {
        setAsistencia(r.data)
        setTotalAsistencia(r.total)
      })
      .catch(() => {})
      .finally(() => setLoadingAsistencia(false))
  }, [tab, trabajadorId, pageAsistencia])

  useEffect(() => {
    if (tab !== 'incidencias') return
    setLoadingIncidencias(true)
    trabajadorService
      .getIncidencias(trabajadorId, pageIncidencias)
      .then((r) => {
        setIncidencias(r.data)
        setTotalIncidencias(r.total)
      })
      .catch(() => {})
      .finally(() => setLoadingIncidencias(false))
  }, [tab, trabajadorId, pageIncidencias])

  const nombreCompleto = detalle
    ? [detalle.nombre, detalle.apellido_paterno, detalle.apellido_materno].filter(Boolean).join(' ')
    : ''

  const tabs: { key: Tab; label: string }[] = [
    { key: 'general', label: 'Datos generales' },
    { key: 'turnos', label: 'Turnos por día' },
    { key: 'asistencia', label: 'Asistencia' },
    { key: 'incidencias', label: 'Incidencias' }
  ]

  return (
    <div className="flex flex-col gap-4">
      {/* Breadcrumb */}
      <div>
        <Link
          to="/trabajadores"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft size={14} />
          Volver al listado
        </Link>
      </div>

      {/* Tarjeta principal */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Header del trabajador */}
        {loadingDetalle ? (
          <div className="px-6 py-8 text-center text-sm text-gray-500">Cargando...</div>
        ) : errorDetalle ? (
          <div className="px-6 py-8 text-center text-sm text-red-600">{errorDetalle}</div>
        ) : detalle ? (
          <>
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="w-14 h-14 rounded-full bg-quintal flex items-center justify-center text-white text-lg font-bold select-none">
                  {iniciales(detalle.nombre, detalle.apellido_paterno)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold text-gray-900">{nombreCompleto}</h1>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                        detalle.activo ? 'bg-green-100 text-green-900' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${detalle.activo ? 'bg-green-800' : 'bg-gray-400'}`}
                      />
                      {detalle.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-sm text-gray-500">
                    <span className="font-medium text-gray-700">#{detalle.numero_empleado}</span>
                    <span>·</span>
                    <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded border border-gray-300 text-gray-700 bg-white">
                      {detalle.categoria}
                    </span>
                    <span>·</span>
                    <span>Ingreso: {detalle.fecha_ingreso}</span>
                  </div>
                </div>
              </div>

              {/* Acciones: solo disponibles para trabajadores activos.
                  Un trabajador dado de baja es de solo lectura. */}
              {detalle.activo === 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/trabajadores/${trabajadorId}/editar`)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                    title="Editar"
                  >
                    <Pencil size={14} />
                    Editar
                  </button>
                  <button
                    onClick={() => setShowBajaModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    Dar de baja
                  </button>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 px-6">
              {tabs.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`pb-3 pt-3 px-1 mr-6 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                    tab === key
                      ? 'border-quintal text-quintal'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Contenido de tabs */}
            <div className="p-6">
              {/* ── Datos generales ─────────────────────────────── */}
              {tab === 'general' && (
                <div className="grid grid-cols-2 divide-x divide-gray-100">
                  {/* Datos personales */}
                  <div className="pr-8">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-5">
                      Datos personales
                    </h3>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                      <div className="col-span-2">
                        <DataField label="CURP" value={detalle.curp} mono />
                      </div>
                      <DataField label="NSS" value={detalle.nss} />
                      <DataField
                        label="Fecha de nacimiento"
                        value={
                          detalle.fecha_nacimiento
                            ? `${detalle.fecha_nacimiento} · ${calcularEdad(detalle.fecha_nacimiento)} años`
                            : undefined
                        }
                      />
                    </div>
                  </div>

                  {/* Información laboral */}
                  <div className="pl-8">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-5">
                      Información laboral
                    </h3>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                      <DataField label="Núm. empleado" value={detalle.numero_empleado} highlight />
                      <DataField label="Fecha de ingreso" value={detalle.fecha_ingreso} />
                      <DataField label="Categoría / Puesto" value={detalle.categoria} />
                      <div className="flex flex-col gap-1">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          Estado
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 self-start text-xs font-medium px-2 py-0.5 rounded-full ${
                            detalle.activo ? 'bg-green-100 text-green-900' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${detalle.activo ? 'bg-green-800' : 'bg-gray-400'}`}
                          />
                          {detalle.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Turnos por día ──────────────────────────────── */}
              {tab === 'turnos' && (
                <div className="flex flex-col gap-6">
                  {/* Turno default */}
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                      Turno default
                    </h3>
                    {detalle.turno_default ? (
                      <div className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg">
                        <div className="w-8 h-8 rounded-lg bg-quintal-light flex items-center justify-center">
                          <Calendar size={16} className="text-quintal" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {detalle.turno_default.nombre}
                          </p>
                          <p className="text-xs text-gray-500">
                            {detalle.turno_default.hora_entrada} –{' '}
                            {detalle.turno_default.hora_salida} · Aplica todos los días sin
                            excepción
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">Sin turno default asignado</p>
                    )}
                  </div>

                  {/* Excepciones */}
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Excepciones por día
                    </h3>
                    <p className="text-xs text-gray-400 mb-3">
                      En estos días el trabajador usa un turno distinto al default.
                    </p>
                    {detalle.excepciones.length === 0 ? (
                      <p className="text-sm text-gray-500">Sin excepciones configuradas</p>
                    ) : (
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr className="border-b border-gray-200">
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Día de la semana
                            </th>
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Turno
                            </th>
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Horario
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {detalle.excepciones.map((exc) => (
                            <tr
                              key={exc.dia_semana}
                              className="border-b border-gray-100 hover:bg-gray-50/50"
                            >
                              <td className="px-4 py-3 text-sm text-gray-800">
                                {DIAS_SEMANA[exc.dia_semana] ?? exc.dia_semana}
                              </td>
                              <td className="px-4 py-3">
                                {exc.hora_entrada === null && exc.hora_salida === null ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border border-blue-200 text-blue-700 bg-blue-50">
                                    <Clock size={11} />
                                    {exc.turno_nombre}
                                  </span>
                                ) : (
                                  <span className="inline-flex text-xs font-medium px-2 py-0.5 rounded border border-gray-300 text-gray-700 bg-white">
                                    {exc.turno_nombre}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {exc.hora_entrada && exc.hora_salida
                                  ? `${exc.hora_entrada} – ${exc.hora_salida}`
                                  : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* ── Asistencia ──────────────────────────────────── */}
              {tab === 'asistencia' && (
                <div>
                  {loadingAsistencia ? (
                    <p className="text-sm text-gray-500 text-center py-8">Cargando...</p>
                  ) : (
                    <>
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr className="border-b border-gray-200">
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Fecha
                            </th>
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Entrada real
                            </th>
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Salida real
                            </th>
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Estado
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {asistencia.length === 0 ? (
                            <tr>
                              <td
                                colSpan={4}
                                className="px-4 py-10 text-center text-sm text-gray-500"
                              >
                                Sin registros de asistencia
                              </td>
                            </tr>
                          ) : (
                            asistencia.map((a, idx) => {
                              const estado = estadoAsistenciaLabel(a)
                              return (
                                <tr
                                  key={idx}
                                  className="border-b border-gray-100 hover:bg-gray-50/50"
                                >
                                  <td className="px-4 py-3 text-sm text-gray-800">{a.fecha}</td>
                                  <td className="px-4 py-3 text-sm text-gray-700 font-medium">
                                    {a.entrada_real ?? '—'}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-700 font-medium">
                                    {a.salida_real ?? '—'}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${estado.className}`}
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                                      {estado.label}
                                    </span>
                                  </td>
                                </tr>
                              )
                            })
                          )}
                        </tbody>
                      </table>
                      <PaginacionSimple
                        total={totalAsistencia}
                        page={pageAsistencia}
                        perPage={25}
                        onPageChange={setPageAsistencia}
                      />
                    </>
                  )}
                </div>
              )}

              {/* ── Incidencias ─────────────────────────────────── */}
              {tab === 'incidencias' && (
                <div>
                  {loadingIncidencias ? (
                    <p className="text-sm text-gray-500 text-center py-8">Cargando...</p>
                  ) : (
                    <>
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr className="border-b border-gray-200">
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Folio
                            </th>
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Tipo
                            </th>
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Fecha
                            </th>
                            <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-4 py-2.5">
                              Observación
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {incidencias.length === 0 ? (
                            <tr>
                              <td
                                colSpan={4}
                                className="px-4 py-10 text-center text-sm text-gray-500"
                              >
                                Sin incidencias registradas
                              </td>
                            </tr>
                          ) : (
                            incidencias.map((inc) => (
                              <tr
                                key={inc.folio}
                                className="border-b border-gray-100 hover:bg-gray-50/50"
                              >
                                <td className="px-4 py-3 text-sm font-medium text-gray-800">
                                  {inc.folio}
                                </td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`inline-flex text-xs font-medium px-2 py-0.5 rounded-full ${tipoIncidenciaStyle(inc.tipo)}`}
                                  >
                                    {TIPO_INCIDENCIA_LABELS[
                                      inc.tipo as keyof typeof TIPO_INCIDENCIA_LABELS
                                    ] ?? inc.tipo}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-700">{inc.fecha}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                  {inc.observaciones || '—'}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                      <PaginacionSimple
                        total={totalIncidencias}
                        page={pageIncidencias}
                        perPage={25}
                        onPageChange={setPageIncidencias}
                      />
                    </>
                  )}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>

      {/* Modal dar de baja */}
      {showBajaModal && detalle && (
        <DarDeBajaModal
          trabajadorId={trabajadorId}
          nombreCompleto={nombreCompleto}
          onClose={() => setShowBajaModal(false)}
          onDadoDeBaja={() => navigate('/trabajadores')}
        />
      )}
    </div>
  )
}

function DataField({
  label,
  value,
  mono = false,
  highlight = false
}: {
  label: string
  value: string | null | undefined
  mono?: boolean
  highlight?: boolean
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p
        className={`text-sm ${highlight ? 'font-semibold text-quintal' : 'font-medium text-gray-900'} ${mono ? 'font-mono' : ''}`}
      >
        {value || '—'}
      </p>
    </div>
  )
}

function PaginacionSimple({
  total,
  page,
  perPage,
  onPageChange
}: {
  total: number
  page: number
  perPage: number
  onPageChange: (p: number) => void
}) {
  const totalPages = Math.ceil(total / perPage)
  if (totalPages <= 1) return null
  const desde = (page - 1) * perPage + 1
  const hasta = Math.min(page * perPage, total)

  return (
    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
      <p className="text-xs text-gray-500">
        {desde}–{hasta} de {total}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="px-2 py-1 text-xs rounded text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Anterior
        </button>
        <span className="text-xs text-gray-500 px-1">
          {page} / {totalPages}
        </span>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className="px-2 py-1 text-xs rounded text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Siguiente
        </button>
      </div>
    </div>
  )
}
