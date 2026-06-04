import { useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'react-toastify'
import { Plus, Search, Filter, Eye, Pencil, Trash2, ChevronDown } from 'lucide-react'
import { employeeService } from '../api/employeeService'
import { departmentService } from '../api/departmentService'
import { roleService } from '../api/roleService'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../utils/errorHandler'
import { formatSalary, formatDate, statusClass, statusLabel } from '../utils/formatters'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Pagination from '../components/ui/Pagination'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import EmployeeForm from '../components/employee/EmployeeForm'
import EmployeeDetailModal from '../components/employee/EmployeeDetailModal'

const STATUSES = ['ACTIVE', 'INACTIVE', 'ON_LEAVE', 'TERMINATED']

export default function EmployeesPage() {
  const { isAdmin } = useAuth()

  // Data state
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [roles, setRoles] = useState([])
  const [paged, setPaged] = useState({ page: 0, totalPages: 0, totalElements: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Filter state
  const [search, setSearch] = useState('')
  const [filterDept, setFilterDept] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [page, setPage] = useState(0)

  // Modal state
  const [createOpen, setCreateOpen] = useState(false)
  const [editEmployee, setEditEmployee] = useState(null)
  const [viewEmployee, setViewEmployee] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Status patch dropdown
  const [statusPatch, setStatusPatch] = useState(null)

  const searchTimer = useRef(null)

  // Load filter lists once
  useEffect(() => {
    Promise.all([departmentService.getAll(), roleService.getAll()]).then(([d, r]) => {
      setDepartments(d.data.data)
      setRoles(r.data.data)
    })
  }, [])

  const fetchEmployees = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let res
      if (search)        res = await employeeService.search(search, page, 10)
      else if (filterDept)   res = await employeeService.byDepartment(filterDept, page, 10)
      else if (filterRole)   res = await employeeService.byRole(filterRole, page, 10)
      else if (filterStatus) res = await employeeService.byStatus(filterStatus, page, 10)
      else                   res = await employeeService.getAll({ page, size: 10, sortBy: 'id', sortDir: 'desc' })

      const data = res.data.data
      setEmployees(data.content)
      setPaged({ page: data.page, totalPages: data.totalPages, totalElements: data.totalElements })
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [page, search, filterDept, filterRole, filterStatus])

  useEffect(() => { fetchEmployees() }, [fetchEmployees])

  // Debounce search
  const handleSearch = (val) => {
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      setSearch(val)
      setFilterDept('')
      setFilterRole('')
      setFilterStatus('')
      setPage(0)
    }, 400)
  }

  const applyFilter = (type, val) => {
    setSearch('')
    setPage(0)
    if (type === 'dept')   { setFilterDept(val);   setFilterRole(''); setFilterStatus('') }
    if (type === 'role')   { setFilterRole(val);   setFilterDept(''); setFilterStatus('') }
    if (type === 'status') { setFilterStatus(val); setFilterDept(''); setFilterRole('') }
  }

  const clearFilters = () => {
    setSearch('')
    setFilterDept('')
    setFilterRole('')
    setFilterStatus('')
    setPage(0)
  }

  const handleCreate = async (data) => {
    setSubmitting(true)
    try {
      await employeeService.create({ ...data, departmentId: Number(data.departmentId), roleId: Number(data.roleId), salary: data.salary ? Number(data.salary) : undefined })
      toast.success('Employee created!')
      setCreateOpen(false)
      fetchEmployees()
    } catch (e) { toast.error(getErrorMessage(e)) }
    finally { setSubmitting(false) }
  }

  const handleUpdate = async (data) => {
    setSubmitting(true)
    try {
      await employeeService.update(editEmployee.id, { ...data, departmentId: Number(data.departmentId), roleId: Number(data.roleId), salary: data.salary ? Number(data.salary) : undefined })
      toast.success('Employee updated!')
      setEditEmployee(null)
      fetchEmployees()
    } catch (e) { toast.error(getErrorMessage(e)) }
    finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await employeeService.delete(deleteTarget.id)
      toast.success('Employee deleted!')
      setDeleteTarget(null)
      fetchEmployees()
    } catch (e) { toast.error(getErrorMessage(e)) }
    finally { setDeleting(false) }
  }

  const handleStatusUpdate = async (id, status) => {
    try {
      await employeeService.updateStatus(id, status)
      toast.success('Status updated!')
      setStatusPatch(null)
      fetchEmployees()
    } catch (e) { toast.error(getErrorMessage(e)) }
  }

  const hasFilter = search || filterDept || filterRole || filterStatus

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Employees</h1>
          <p className="text-slate-500 text-sm mt-0.5">{paged.totalElements} total records</p>
        </div>
        {isAdmin && (
          <button onClick={() => setCreateOpen(true)} className="btn-primary">
            <Plus size={16} /> Add Employee
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input-field pl-9"
              placeholder="Search by name…"
              onChange={e => handleSearch(e.target.value)}
            />
          </div>

          {/* Department filter */}
          <select
            value={filterDept}
            onChange={e => applyFilter('dept', e.target.value)}
            className="input-field w-auto min-w-[150px] bg-white"
          >
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.departmentName}</option>)}
          </select>

          {/* Role filter */}
          <select
            value={filterRole}
            onChange={e => applyFilter('role', e.target.value)}
            className="input-field w-auto min-w-[130px] bg-white"
          >
            <option value="">All Roles</option>
            {roles.map(r => <option key={r.id} value={r.id}>{r.roleName}</option>)}
          </select>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={e => applyFilter('status', e.target.value)}
            className="input-field w-auto min-w-[130px] bg-white"
          >
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>

          {hasFilter && (
            <button onClick={clearFilters} className="btn-secondary text-sm">
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchEmployees} />
        ) : employees.length === 0 ? (
          <EmptyState
            title="No employees found"
            description={hasFilter ? 'Try adjusting your filters.' : 'Add your first employee to get started.'}
            action={isAdmin && !hasFilter ? (
              <button onClick={() => setCreateOpen(true)} className="btn-primary mt-2">
                <Plus size={16} /> Add Employee
              </button>
            ) : null}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left border-b border-slate-100">
                    {['Name', 'Email', 'Department', 'Role', 'Salary', 'Joining Date', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {employees.map(emp => (
                    <tr key={emp.id} className="hover:bg-slate-50/60 transition-colors group">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold uppercase shrink-0">
                            {emp.firstName?.[0]}{emp.lastName?.[0]}
                          </div>
                          <span className="font-medium text-slate-800 whitespace-nowrap">{emp.fullName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">{emp.email}</td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">{emp.departmentName}</td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">{emp.roleName}</td>
                      <td className="px-4 py-3.5 text-slate-700 font-medium whitespace-nowrap">{formatSalary(emp.salary)}</td>
                      <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">{formatDate(emp.joiningDate)}</td>
                      <td className="px-4 py-3.5">
                        {isAdmin ? (
                          <div className="relative">
                            <button
                              onClick={() => setStatusPatch(statusPatch?.id === emp.id ? null : emp)}
                              className={`${statusClass(emp.status)} cursor-pointer flex items-center gap-1`}
                            >
                              {statusLabel(emp.status)}
                              <ChevronDown size={12} />
                            </button>
                            {statusPatch?.id === emp.id && (
                              <div className="absolute left-0 top-full mt-1 z-10 bg-white border border-slate-100 rounded-xl shadow-lg py-1 min-w-[140px]">
                                {STATUSES.map(s => (
                                  <button
                                    key={s}
                                    className="block w-full text-left px-4 py-2 text-xs hover:bg-slate-50 text-slate-700"
                                    onClick={() => handleStatusUpdate(emp.id, s)}
                                  >
                                    {s.replace('_', ' ')}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className={statusClass(emp.status)}>{statusLabel(emp.status)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setViewEmployee(emp)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-primary-600 transition-colors"
                            title="View"
                          >
                            <Eye size={15} />
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                onClick={() => setEditEmployee(emp)}
                                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-amber-600 transition-colors"
                                title="Edit"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={() => setDeleteTarget(emp)}
                                className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                                title="Delete"
                              >
                                <Trash2 size={15} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3">
              <p className="text-xs text-slate-500">
                Page {paged.page + 1} of {paged.totalPages} · {paged.totalElements} records
              </p>
              <Pagination page={page} totalPages={paged.totalPages} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add New Employee" size="lg">
        <EmployeeForm onSubmit={handleCreate} loading={submitting} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editEmployee} onClose={() => setEditEmployee(null)} title="Edit Employee" size="lg">
        <EmployeeForm onSubmit={handleUpdate} defaultValues={editEmployee} loading={submitting} />
      </Modal>

      {/* View Modal */}
      <EmployeeDetailModal open={!!viewEmployee} onClose={() => setViewEmployee(null)} employee={viewEmployee} />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Employee"
        message={`Are you sure you want to delete ${deleteTarget?.fullName}? This action cannot be undone.`}
      />
    </div>
  )
}
