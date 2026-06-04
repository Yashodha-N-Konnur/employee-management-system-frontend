import { useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'react-toastify'
import { Plus, Search, Pencil, Trash2, Building2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { departmentService } from '../api/departmentService'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../utils/errorHandler'
import { formatDateTime } from '../utils/formatters'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'

function DeptForm({ onSubmit, defaultValues, loading }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues })

  useEffect(() => { if (defaultValues) reset(defaultValues) }, [defaultValues, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Department Name <span className="text-red-500">*</span></label>
        <input
          {...register('departmentName', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 chars' } })}
          className={`input-field ${errors.departmentName ? 'input-error' : ''}`}
          placeholder="Engineering"
        />
        {errors.departmentName && <p className="text-red-500 text-xs mt-1">{errors.departmentName.message}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Department Code <span className="text-red-500">*</span></label>
        <input
          {...register('departmentCode', {
            required: 'Code is required',
            minLength: { value: 2, message: 'Min 2 chars' },
            pattern: { value: /^[A-Z0-9_]+$/, message: 'Must be uppercase letters, digits, or underscores' }
          })}
          className={`input-field ${errors.departmentCode ? 'input-error' : ''}`}
          placeholder="ENG"
        />
        {errors.departmentCode && <p className="text-red-500 text-xs mt-1">{errors.departmentCode.message}</p>}
        <p className="text-xs text-slate-400 mt-1">Uppercase letters, digits, underscores only (e.g. ENG, HR, FIN)</p>
      </div>
      <div className="flex justify-end pt-1">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving…' : defaultValues?.id ? 'Update Department' : 'Create Department'}
        </button>
      </div>
    </form>
  )
}

export default function DepartmentsPage() {
  const { isAdmin } = useAuth()
  const [departments, setDepartments] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [editDept, setEditDept] = useState(null)
  const [deleteDept, setDeleteDept] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const searchTimer = useRef(null)

  const fetchDepartments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await departmentService.getAll()
      setDepartments(res.data.data)
      setFiltered(res.data.data)
    } catch (e) { setError(getErrorMessage(e)) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchDepartments() }, [fetchDepartments])

  const handleSearch = (val) => {
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(async () => {
      if (!val.trim()) return setFiltered(departments)
      try {
        const res = await departmentService.search(val)
        setFiltered(res.data.data)
      } catch {}
    }, 400)
  }

  const handleCreate = async (data) => {
    setSubmitting(true)
    try {
      await departmentService.create(data)
      toast.success('Department created!')
      setCreateOpen(false)
      fetchDepartments()
    } catch (e) { toast.error(getErrorMessage(e)) }
    finally { setSubmitting(false) }
  }

  const handleUpdate = async (data) => {
    setSubmitting(true)
    try {
      await departmentService.update(editDept.id, data)
      toast.success('Department updated!')
      setEditDept(null)
      fetchDepartments()
    } catch (e) { toast.error(getErrorMessage(e)) }
    finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await departmentService.delete(deleteDept.id)
      toast.success('Department deleted!')
      setDeleteDept(null)
      fetchDepartments()
    } catch (e) { toast.error(getErrorMessage(e)) }
    finally { setDeleting(false) }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Departments</h1>
          <p className="text-slate-500 text-sm mt-0.5">{departments.length} total</p>
        </div>
        {isAdmin && (
          <button onClick={() => setCreateOpen(true)} className="btn-primary">
            <Plus size={16} /> Add Department
          </button>
        )}
      </div>

      <div className="card p-4">
        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-9" placeholder="Search departments…" onChange={e => handleSearch(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? <LoadingSpinner /> : error ? <ErrorState message={error} onRetry={fetchDepartments} /> :
        filtered.length === 0 ? (
          <EmptyState title="No departments found" description="Create your first department." action={isAdmin && <button onClick={() => setCreateOpen(true)} className="btn-primary mt-2"><Plus size={16}/>Add Department</button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-left">
                  {['Department', 'Code', 'Employees', 'Created', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(dept => (
                  <tr key={dept.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center">
                          <Building2 size={16} className="text-purple-600" />
                        </div>
                        <span className="font-medium text-slate-800">{dept.departmentName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-mono font-medium">{dept.departmentCode}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{dept.employeeCount}</td>
                    <td className="px-5 py-4 text-slate-500 text-xs">{formatDateTime(dept.createdAt)}</td>
                    <td className="px-5 py-4">
                      {isAdmin && (
                        <div className="flex items-center gap-1">
                          <button onClick={() => setEditDept(dept)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-amber-600 transition-colors"><Pencil size={15} /></button>
                          <button onClick={() => setDeleteDept(dept)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={15} /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add Department" size="sm">
        <DeptForm onSubmit={handleCreate} loading={submitting} />
      </Modal>
      <Modal open={!!editDept} onClose={() => setEditDept(null)} title="Edit Department" size="sm">
        <DeptForm onSubmit={handleUpdate} defaultValues={editDept} loading={submitting} />
      </Modal>
      <ConfirmDialog open={!!deleteDept} onClose={() => setDeleteDept(null)} onConfirm={handleDelete} loading={deleting}
        title="Delete Department" message={`Delete "${deleteDept?.departmentName}"? Employees in this department may be affected.`} />
    </div>
  )
}
