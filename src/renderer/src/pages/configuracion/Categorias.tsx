import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { categoriaService } from '@/services/configuracion.service'
import CategoriaFormModal from '@/pages/configuracion/CategoriaFormModal'
import CategoriaDeleteModal from '@/pages/configuracion/CategoriaDeleteModal'
import type { Categoria } from '@/types/configuracion'

export default function Categorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Modals
  const [showFormModal, setShowFormModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedCategoria, setSelectedCategoria] = useState<Categoria | null>(null)

  const fetchCategorias = async () => {
    try {
      const { data, total } = await categoriaService.listar()
      setCategorias(data)
      setTotal(total)
    } catch {
      setError('Error al cargar las categorías')
    }
  }

  useEffect(() => {
    let mounted = true

    categoriaService
      .listar()
      .then(({ data, total }) => {
        if (mounted) {
          setCategorias(data)
          setTotal(total)
        }
      })
      .catch(() => {
        if (mounted) setError('Error al cargar las categorías')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const openCreate = () => {
    setSelectedCategoria(null)
    setShowFormModal(true)
  }

  const openEdit = (categoria: Categoria) => {
    setSelectedCategoria(categoria)
    setShowFormModal(true)
  }

  const openDelete = (categoria: Categoria) => {
    setSelectedCategoria(categoria)
    setShowDeleteModal(true)
  }

  const handleSaved = () => {
    setShowFormModal(false)
    void fetchCategorias()
  }

  const handleDeleted = () => {
    setShowDeleteModal(false)
    void fetchCategorias()
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Categorías laborales</h2>
          <p className="text-xs text-gray-600 mt-0.5">
            {total} categorías registradas en el sistema
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 bg-quintal hover:bg-quintal-dark text-white text-sm font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
        >
          <Plus size={16} />
          Nueva categoría
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mx-6 mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="px-6 py-12 text-center text-sm text-gray-600">Cargando...</div>
      ) : (
        <table className="w-full table-fixed">
          <thead className="bg-gray-50">
            <tr className="border-b border-gray-200">
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-6 py-3 w-[22%]">
                Categoría
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-6 py-3 w-[42%]">
                Descripción
              </th>
              <th className="text-right text-xs font-semibold text-gray-600 uppercase tracking-wider px-6 py-3 w-[12%]">
                Asignados
              </th>
              <th className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wider px-6 py-3 w-[14%]">
                Estado
              </th>
              <th className="px-6 py-3 w-20"></th>
            </tr>
          </thead>
          <tbody>
            {categorias.map((categoria) => (
              <tr
                key={categoria.categoria_id}
                className="border-b border-gray-200 hover:bg-gray-50/50 transition-colors"
              >
                <td className="px-6 py-3.5 text-sm font-medium text-gray-900 break-words">
                  {categoria.nombre}
                </td>
                <td className="px-6 py-3.5 text-sm text-gray-600 break-words">
                  {categoria.descripcion || '—'}
                </td>
                <td className="px-6 py-3.5 text-sm text-gray-700 text-right">
                  {categoria.trabajadores ?? 0}
                </td>
                <td className="px-6 py-3.5">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                      categoria.activo ? 'bg-green-100 text-green-900' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        categoria.activo ? 'bg-green-800' : 'bg-gray-400'
                      }`}
                    ></span>
                    {categoria.activo ? 'Activa' : 'Inactiva'}
                  </span>
                </td>
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(categoria)}
                      className="p-1.5 text-gray-600 hover:text-blue-800 hover:bg-blue-200 hover:rounded transition-colors cursor-pointer"
                      title="Editar"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => openDelete(categoria)}
                      className="p-1.5 text-gray-600 hover:text-red-800 hover:bg-red-200 hover:rounded transition-colors cursor-pointer"
                      title="Eliminar"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {categorias.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-600">
                  No hay categorías registradas
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {/* Modals */}
      {showFormModal && (
        <CategoriaFormModal
          categoria={selectedCategoria}
          onClose={() => setShowFormModal(false)}
          onSaved={handleSaved}
        />
      )}

      {showDeleteModal && selectedCategoria && (
        <CategoriaDeleteModal
          categoria={selectedCategoria}
          onClose={() => setShowDeleteModal(false)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  )
}
