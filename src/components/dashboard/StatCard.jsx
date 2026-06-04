export default function StatCard({ title, value, icon: Icon, color, sub }) {
  const colors = {
    blue:   { bg: 'bg-blue-50',   text: 'text-blue-600',   icon: 'bg-blue-600' },
    green:  { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'bg-emerald-600' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', icon: 'bg-orange-600' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', icon: 'bg-purple-600' },
  }
  const c = colors[color] || colors.blue

  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl ${c.icon} flex items-center justify-center shrink-0`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-800">{value ?? '—'}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}
