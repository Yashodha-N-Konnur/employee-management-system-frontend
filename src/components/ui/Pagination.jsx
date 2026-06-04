import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  const pages = []
  const delta = 2
  for (let i = Math.max(0, page - delta); i <= Math.min(totalPages - 1, page + delta); i++) {
    pages.push(i)
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 0}
        className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 text-slate-600 transition-colors"
      >
        <ChevronLeft size={16} />
      </button>

      {pages[0] > 0 && (
        <>
          <button onClick={() => onPageChange(0)} className="w-8 h-8 rounded-lg text-sm text-slate-600 hover:bg-slate-100">1</button>
          {pages[0] > 1 && <span className="text-slate-400 text-sm">…</span>}
        </>
      )}

      {pages.map(p => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`w-8 h-8 rounded-lg text-sm transition-colors ${p === page ? 'bg-primary-600 text-white font-medium' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          {p + 1}
        </button>
      ))}

      {pages[pages.length - 1] < totalPages - 1 && (
        <>
          {pages[pages.length - 1] < totalPages - 2 && <span className="text-slate-400 text-sm">…</span>}
          <button onClick={() => onPageChange(totalPages - 1)} className="w-8 h-8 rounded-lg text-sm text-slate-600 hover:bg-slate-100">{totalPages}</button>
        </>
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages - 1}
        className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 text-slate-600 transition-colors"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
