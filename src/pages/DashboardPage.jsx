import { useEffect, useState } from 'react'
import { Users, Building2, Briefcase, UserCheck, UserX, Clock, UserMinus } from 'lucide-react'
import { employeeService } from '../api/employeeService'
import { departmentService } from '../api/departmentService'
import { roleService } from '../api/roleService'
import StatCard from '../components/dashboard/StatCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recentEmployees, setRecentEmployees] = useState([])

  useEffect(() => {
    const fetch = async () => {
      try {
        const [empRes, deptRes, roleRes,
               activeRes, inactiveRes, leaveRes, termRes] = await Promise.all([
          employeeService.getAll({ page: 0, size: 5, sortBy: 'id', sortDir: 'desc' }),
          departmentService.getAll(),
          roleService.getAll(),
          employeeService.byStatus('ACTIVE', 0, 1),
          employeeService.byStatus('INACTIVE', 0, 1),
          employeeService.byStatus('ON_LEAVE', 0, 1),
          employeeService.byStatus('TERMINATED', 0, 1),
        ])

        const empData   = empRes.data.data
        const deptList  = deptRes.data.data
        const roleList  = roleRes.data.data

        setStats({
          total:      empData.totalElements,
          departments: deptList.length,
          roles:      roleList.length,
          active:     activeRes.data.data.totalElements,
          inactive:   inactiveRes.data.data.totalElements,
          onLeave:    leaveRes.data.data.totalElements,
          terminated: termRes.data.data.totalElements,
        })
        setRecentEmployees(empData.content)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  if (loading) return <LoadingSpinner text="Loading dashboard…" />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Overview of your organization</p>
      </div>

      {/* Main stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Employees"  value={stats?.total}       icon={Users}     color="blue"   />
        <StatCard title="Departments"      value={stats?.departments} icon={Building2} color="purple" />
        <StatCard title="Roles"            value={stats?.roles}       icon={Briefcase} color="orange" />
        <StatCard title="Active"           value={stats?.active}      icon={UserCheck} color="green"  />
      </div>

      {/* Status breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
            <UserX size={18} className="text-slate-500" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Inactive</p>
            <p className="text-xl font-bold text-slate-700">{stats?.inactive ?? 0}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
            <Clock size={18} className="text-amber-500" />
          </div>
          <div>
            <p className="text-xs text-slate-500">On Leave</p>
            <p className="text-xl font-bold text-slate-700">{stats?.onLeave ?? 0}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
            <UserMinus size={18} className="text-red-500" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Terminated</p>
            <p className="text-xl font-bold text-slate-700">{stats?.terminated ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Recent employees */}
      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Recent Employees</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left">
                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Department</th>
                <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {recentEmployees.map(emp => (
                <tr key={emp.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-slate-800">{emp.fullName}</td>
                  <td className="px-5 py-3.5 text-slate-500">{emp.email}</td>
                  <td className="px-5 py-3.5 text-slate-600">{emp.departmentName}</td>
                  <td className="px-5 py-3.5">
                    <span className={`badge-${emp.status?.toLowerCase()}`}>
                      {emp.status?.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
