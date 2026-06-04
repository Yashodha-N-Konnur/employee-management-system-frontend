import Modal from '../ui/Modal'
import { formatSalary, formatDate, formatDateTime, statusClass, statusLabel } from '../../utils/formatters'
import { Mail, Phone, Building2, Briefcase, Calendar, DollarSign, Clock } from 'lucide-react'

export default function EmployeeDetailModal({ open, onClose, employee }) {
  if (!employee) return null
  const Item = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 py-3 border-b border-slate-50 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
        <Icon size={15} className="text-slate-500" />
      </div>
      <div>
        <p className="text-xs text-slate-400 font-medium">{label}</p>
        <p className="text-sm text-slate-800 font-medium mt-0.5">{value || '—'}</p>
      </div>
    </div>
  )

  return (
    <Modal open={open} onClose={onClose} title="Employee Details" size="md">
      {/* Header */}
      <div className="flex items-center gap-4 pb-5 border-b border-slate-100 mb-5">
        <div className="w-14 h-14 rounded-2xl bg-primary-600 flex items-center justify-center text-white text-xl font-bold uppercase">
          {employee.firstName?.[0]}{employee.lastName?.[0]}
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">{employee.fullName}</h2>
          <p className="text-sm text-slate-500">{employee.roleName}</p>
          <span className={`${statusClass(employee.status)} mt-1`}>{statusLabel(employee.status)}</span>
        </div>
      </div>

      <div className="space-y-0">
        <Item icon={Mail}      label="Email"       value={employee.email} />
        <Item icon={Phone}     label="Phone"       value={employee.phone} />
        <Item icon={Building2} label="Department"  value={`${employee.departmentName} (${employee.departmentCode})`} />
        <Item icon={Briefcase} label="Role"        value={employee.roleName} />
        <Item icon={DollarSign}label="Salary"      value={formatSalary(employee.salary)} />
        <Item icon={Calendar}  label="Joining Date" value={formatDate(employee.joiningDate)} />
        <Item icon={Clock}     label="Last Updated" value={formatDateTime(employee.updatedAt)} />
      </div>
    </Modal>
  )
}
