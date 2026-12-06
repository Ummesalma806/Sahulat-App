const COLORS = {
  Requested: 'bg-amber-100 text-amber-700',
  Accepted: 'bg-orange-100 text-orange-700',
  'On the way': 'bg-rose-100 text-rose-700',
  'In Progress': 'bg-pink-100 text-pink-700',
  Completed: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-stone-200 text-stone-600',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${COLORS[status] || 'bg-stone-100 text-stone-600'}`}>
      {status}
    </span>
  )
}
