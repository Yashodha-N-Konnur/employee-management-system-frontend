import { Inbox } from 'lucide-react'

export default function EmptyState({ title = 'No data found', description = 'Nothing to show here yet.', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
        <Inbox size={28} className="text-slate-400" />
      </div>
      <h3 className="font-semibold text-slate-700">{title}</h3>
      <p className="text-sm text-slate-500">{description}</p>
      {action}
    </div>
  )
}
