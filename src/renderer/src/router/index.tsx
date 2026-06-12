import { Routes, Route, Navigate } from 'react-router-dom'
import PrivateRoute from '@/router/PrivateRoute'
import PublicRoute from '@/router/PublicRoute'

import Login from '@/pages/auth/Login'
import Perfil from '@/pages/auth/Perfil'
import Layout from '@/components/layout/Layout'

import AsistenciaLayout from '@/pages/asistencia/AsistenciaLayout'
import AsistenciaDiaria from '@/pages/asistencia/AsistenciaDiaria'
import ImportarTXT from '@/pages/asistencia/ImportarTXT'
import Historial from '@/pages/asistencia/Historial'
import DetalleImportacion from '@/pages/asistencia/DetalleImportacion'

import ReportesLayout from '@/pages/reportes/ReportesLayout'
import ReporteDiario from '@/pages/reportes/AsistenciaDiaria'
import ReporteSemanal from '@/pages/reportes/ReporteSemanal'
import RegistroActividades from '@/pages/reportes/RegistroActividades'

import Trabajadores from '@/pages/trabajadores/Trabajadores'
import DetalleTrabajador from '@/pages/trabajadores/DetalleTrabajador'
import AltaTrabajador from '@/pages/trabajadores/AltaTrabajador'
import EditarTrabajador from '@/pages/trabajadores/EditarTrabajador'

import Incidencias from '@/pages/incidencias/Incidencias'

import Configuracion from '@/pages/configuracion/Configuracion'
import Categorias from '@/pages/configuracion/Categorias'
import Turnos from '@/pages/configuracion/Turnos'

export default function AppRouter() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/asistencia" replace />} />

        <Route path="asistencia" element={<AsistenciaLayout />}>
          <Route index element={<AsistenciaDiaria />} />
          <Route path="importar" element={<ImportarTXT />} />
          <Route path="historial" element={<Historial />} />
          <Route path="historial/:id" element={<DetalleImportacion />} />
        </Route>

        <Route path="reportes" element={<ReportesLayout />}>
          <Route index element={<ReporteDiario />} />
          <Route path="semanal" element={<ReporteSemanal />} />
          <Route path="actividades" element={<RegistroActividades />} />
        </Route>

        <Route path="trabajadores" element={<Trabajadores />} />
        <Route path="trabajadores/nuevo" element={<AltaTrabajador />} />
        <Route path="trabajadores/:id" element={<DetalleTrabajador />} />
        <Route path="trabajadores/:id/editar" element={<EditarTrabajador />} />

        <Route path="perfil" element={<Perfil />} />

        <Route path="incidencias" element={<Incidencias />} />

        <Route path="configuracion" element={<Configuracion />}>
          <Route index element={<Navigate to="/configuracion/categorias" replace />} />
          <Route path="categorias" element={<Categorias />} />
          <Route path="turnos" element={<Turnos />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
