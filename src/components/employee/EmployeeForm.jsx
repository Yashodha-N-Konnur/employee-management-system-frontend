import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { departmentService } from '../../api/departmentService'
import { roleService } from '../../api/roleService'

const STATUSES = ['ACTIVE', 'INACTIVE', 'ON_LEAVE', 'TERMINATED']

export default function EmployeeForm({ onSubmit, defaultValues, loading }) {
  const [departments, setDepartments] = useState([])
  const [roles, setRoles] = useState([])

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: defaultValues || {}
  })

  useEffect(() => {
    Promise.all([departmentService.getAll(), roleService.getAll()]).then(([d, r]) => {
      setDepartments(d.data.data)
      setRoles(r.data.data)
    })
  }, [])

  useEffect(() => {
    if (defaultValues) {
      reset({
        ...defaultValues,
        departmentId: defaultValues.departmentId?.toString(),
        roleId: defaultValues.roleId?.toString(),
        salary: defaultValues.salary?.toString(),
        joiningDate: defaultValues.joiningDate?.split('T')[0],
      })
    }
  }, [defaultValues, reset])

  const Label = ({ children, required }) => (
    <label className="block text-sm font-medium text-slate-700 mb-1.5">
      {children}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  )
  const Error = ({ msg }) => msg ? <p className="text-red-500 text-xs mt-1">{msg}</p> : null

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label required>First Name</Label>
          <input
            {...register('firstName', { required: 'First name is required', minLength: { value: 2, message: 'Min 2 chars' } })}
            className={`input-field ${errors.firstName ? 'input-error' : ''}`}
            placeholder="John"
          />
          <Error msg={errors.firstName?.message} />
        </div>
        <div>
          <Label required>Last Name</Label>
          <input
            {...register('lastName', { required: 'Last name is required', minLength: { value: 2, message: 'Min 2 chars' } })}
            className={`input-field ${errors.lastName ? 'input-error' : ''}`}
            placeholder="Doe"
          />
          <Error msg={errors.lastName?.message} />
        </div>
      </div>

      <div>
        <Label required>Email</Label>
        <input
          {...register('email', {
            required: 'Email is required',
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' }
          })}
          type="email"
          className={`input-field ${errors.email ? 'input-error' : ''}`}
          placeholder="john.doe@company.com"
        />
        <Error msg={errors.email?.message} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Phone</Label>
          <input
            {...register('phone', {
              pattern: { value: /^[6-9]\d{9}$/, message: 'Must be a valid 10-digit Indian mobile' }
            })}
            className={`input-field ${errors.phone ? 'input-error' : ''}`}
            placeholder="9876543210"
          />
          <Error msg={errors.phone?.message} />
        </div>
        <div>
          <Label>Salary</Label>
          <input
            {...register('salary', {
              min: { value: 0.01, message: 'Must be > 0' },
              max: { value: 9999999.99, message: 'Too large' }
            })}
            type="number"
            step="0.01"
            className={`input-field ${errors.salary ? 'input-error' : ''}`}
            placeholder="75000.00"
          />
          <Error msg={errors.salary?.message} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Joining Date</Label>
          <input
            {...register('joiningDate')}
            type="date"
            max={new Date().toISOString().split('T')[0]}
            className="input-field"
          />
        </div>
        <div>
          <Label>Status</Label>
          <select {...register('status')} className="input-field bg-white">
            <option value="">Select status</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label required>Department</Label>
          <select
            {...register('departmentId', { required: 'Department is required' })}
            className={`input-field bg-white ${errors.departmentId ? 'input-error' : ''}`}
          >
            <option value="">Select department</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.departmentName}</option>)}
          </select>
          <Error msg={errors.departmentId?.message} />
        </div>
        <div>
          <Label required>Role</Label>
          <select
            {...register('roleId', { required: 'Role is required' })}
            className={`input-field bg-white ${errors.roleId ? 'input-error' : ''}`}
          >
            <option value="">Select role</option>
            {roles.map(r => <option key={r.id} value={r.id}>{r.roleName}</option>)}
          </select>
          <Error msg={errors.roleId?.message} />
        </div>
      </div>

      <div className="pt-2 flex justify-end gap-3">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving…' : defaultValues ? 'Update Employee' : 'Create Employee'}
        </button>
      </div>
    </form>
  )
}
