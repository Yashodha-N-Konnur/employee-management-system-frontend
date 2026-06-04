import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Building2, Briefcase, X, Shield } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { to: '/dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/employees',   label: 'Employees',   icon: Users },
  { to: '/departments', label: 'Departments', icon: Building2 },
  { to: '/roles',       label: 'Roles',       icon: Briefcase },
]

export default function Sidebar({ open, onClose }) {
  const { user, isAdmin } = useAuth()

  return (
    <aside className={`
      fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 flex flex-col
      transform transition-transform duration-300 ease-in-out
      lg:relative lg:translate-x-0 lg:z-auto
      ${open ? 'translate-x-0' : '-translate-x-full'}
    `}>
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-slate-700/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <Shield size={16} className="text-white" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">EMS</span>
        </div>
        <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white p-1 rounded">
          <X size={18} />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150
              ${isActive
                ? 'bg-primary-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'}`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User badge */}
      <div className="p-3 border-t border-slate-700/60">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-800/60">
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold uppercase">
            {user?.username?.[0] || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.username}</p>
            <p className="text-xs text-slate-400">{isAdmin ? 'Administrator' : 'Viewer'}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
