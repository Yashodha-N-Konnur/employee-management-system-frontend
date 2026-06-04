import { useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'react-toastify'
import { Plus, Search, Pencil, Trash2, Briefcase } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { roleService } from '../api/roleService'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../utils/errorHandler'
import { formatDateTime } from '../utils/formatters'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'

function RoleForm({ onSubmit, defaultValues, loading }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues })
  useEffect(() => { if (defaultValues) reset(defaultValues) }, [defaultValues, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Role Name <span className="text-red-500">*</span></label>
        <input
          {...register('roleName', { required: 'Role name is required', minLength: { value: 2, message: 'Min 2 chars' } })}
          className={`input-field ${errors.roleName ? 'input-error' : ''}`}
          placeholder="Software Engineer"
        />
        {errors.roleName && <p className="text-red-500 text-xs mt-1">{errors.roleName.message}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
        <textarea
          {...register('roleDescription', { maxLength: { value: 255, message: 'Max 255 chars' } })}
          rows={3}
          className={`input-field resize-none ${errors.roleDescription ? 'input-error' : ''}`}
          placeholder="Brief description of this role…"
        />
        {errors.roleDescription && <p className="text-red-500 text-xs mt-1">{errors.roleDescription.message}</p>}
      </div>
      <div className="flex justify-end pt-1">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving…' : defaultValues?.id ? 'Update Role' : 'Create Role'}
        </button>
      </div>
    </form>
  )
}

export default function RolesPage() {
  const { isAdmin } = useAuth()
  const [roles, setRoles] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [editRole, setEditRole] = useState(null)
  const [deleteRole, setDeleteRole] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const searchTimer = useRef(null)

  const fetchRoles = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await roleService.getAll()
      setRoles(res.data.data)
      setFiltered(res.data.data)
    } catch (e) { setError(getErrorMessage(e)) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchRoles() }, [fetchRoles])

  const handleSearch = (val) => {
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(async () => {
      if (!val.trim()) return setFiltered(roles)
      try { const res = await roleService.search(val); setFiltered(res.data.data) } catch {}
    }, 400)
  }

  const handleCreate = async (data) => {
    setSubmitting(true)
    try { await roleService.create(data); toast.success('Role created!'); setCreateOpen(false); fetchRoles() }
    catch (e) { toast.error(getErrorMessage(e)) }
    finally { setSubmitting(false) }
  }

  const handleUpdate = async (data) => {
    setSubmitting(true)
    try { await roleService.update(editRole.id, data); toast.success('Role updated!'); setEditRole(null); fetchRoles() }
    catch (e) { toast.error(getErrorMessage(e)) }
    finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await roleService.delete(deleteRole.id); toast.success('Role deleted!'); setDeleteRole(null); fetchRoles() }
    catch (e) { toast.error(getErrorMessage(e)) }
    finally { setDeleting(false) }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Roles</h1>
          <p className="text-slate-500 text-sm mt-0.5">{roles.length} total</p>
        </div>
        {isAdmin && (
          <button onClick={() => setCreateOpen(true)} className="btn-primary">
            <Plus size={16} /> Add Role
          </button>
        )}
      </div>

      <div className="card p-4">
        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-9" placeholder="Search roles…" onChange={e => handleSearch(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? <LoadingSpinner /> : error ? <ErrorState message={error} onRetry={fetchRoles} /> :
        filtered.length === 0 ? (
          <EmptyState title="No roles found" description="Create your first role." action={isAdmin && <button onClick={() => setCreateOpen(true)} className="btn-primary mt-2"><Plus size={16}/>Add Role</button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-left">
                  {['Role', 'Description', 'Employees', 'Created', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(role => (
                  <tr key={role.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-orange-100 flex items-center justify-center">
                          <Briefcase size={16} className="text-orange-600" />
                        </div>
                        <span className="font-medium text-slate-800">{role.roleName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-500 max-w-xs truncate">{role.roleDescription || '—'}</td>
                    <td className="px-5 py-4 text-slate-600">{role.employeeCount}</td>
                    <td className="px-5 py-4 text-slate-500 text-xs">{formatDateTime(role.createdAt)}</td>
                    <td className="px-5 py-4">
                      {isAdmin && (
                        <div className="flex items-center gap-1">
                          <button onClick={() => setEditRole(role)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-amber-600 transition-colors"><Pencil size={15} /></button>
                          <button onClick={() => setDeleteRole(role)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={15} /></button>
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

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add Role" size="sm">
        <RoleForm onSubmit={handleCreate} loading={submitting} />
      </Modal>
      <Modal open={!!editRole} onClose={() => setEditRole(null)} title="Edit Role" size="sm">
        <RoleForm onSubmit={handleUpdate} defaultValues={editRole} loading={submitting} />
      </Modal>
      <ConfirmDialog open={!!deleteRole} onClose={() => setDeleteRole(null)} onConfirm={handleDelete} loading={deleting}
        title="Delete Role" message={`Delete "${deleteRole?.roleName}"? Employees assigned this role may be affected.`} />
    </div>
  )
}
