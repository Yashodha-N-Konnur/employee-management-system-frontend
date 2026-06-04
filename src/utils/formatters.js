/** Format salary as Indian currency */
export const formatSalary = (val) =>
  val != null ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val) : '—'

/** Format date string */
export const formatDate = (val) =>
  val ? new Date(val).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' }) : '—'

/** Format datetime string */
export const formatDateTime = (val) =>
  val ? new Date(val).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'

/** Status → badge CSS class */
export const statusClass = (status) => {
  const map = { ACTIVE: 'badge-active', INACTIVE: 'badge-inactive', ON_LEAVE: 'badge-on_leave', TERMINATED: 'badge-terminated' }
  return map[status] || 'badge-inactive'
}

/** Status label (title-case) */
export const statusLabel = (status) =>
  status?.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) || '—'
