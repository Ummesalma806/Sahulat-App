import StatusBadge from './StatusBadge'

// Status history (sirf parhne ke liye, kabhi edit nahi hoti)
export default function StatusTimeline({ history = [] }) {
  return (
    <ol className="mt-3 border-l-2 border-orange-200 pl-4 space-y-3">
      {history.map((h, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-[1.4rem] top-1 w-3 h-3 rounded-full bg-orange-500 ring-4 ring-orange-100" />
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={h.status} />
            <span className="text-xs text-stone-500 capitalize">by {h.role}</span>
            <span className="text-xs text-stone-400">{new Date(h.at).toLocaleString()}</span>
          </div>
          {h.note && <p className="text-xs text-stone-500 mt-1">{h.note}</p>}
        </li>
      ))}
    </ol>
  )
}
