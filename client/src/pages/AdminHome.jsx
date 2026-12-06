import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BadgeCheck, Download, FileText, RefreshCw, Search, XCircle } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import { AREAS, CATEGORIES, STATUSES } from '../constants'

const inp =
  'bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15'

// Chhoti bar list: har row ka bar total ke hisaab se
function BarList({ title, rows = [] }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-5">
      <h3 className="font-bold mb-3">{title}</h3>
      {rows.length === 0 && <p className="text-sm text-stone-400">Abhi data nahi</p>}
      <div className="space-y-2.5">
        {rows.map((r) => (
          <div key={r.name}>
            <div className="flex justify-between text-sm">
              <span className="text-stone-600">{r.name}</span>
              <span className="font-bold">{r.count}</span>
            </div>
            <div className="h-2 rounded-full bg-stone-100 mt-1 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-pink-500"
                style={{ width: `${(r.count / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminHome() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [bookings, setBookings] = useState([])
  const [filters, setFilters] = useState({ status: '', category: '', area: '', q: '' })
  const [apps, setApps] = useState([])
  const [appFilter, setAppFilter] = useState('pending')
  const [rejecting, setRejecting] = useState(null) // application id
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState(null)

  const flash = (type, text) => {
    setNotice({ type, text })
    setTimeout(() => setNotice(null), 3500)
  }

  const loadStats = useCallback(() => api.get('/admin/stats').then((r) => setStats(r.data)), [])

  const loadBookings = useCallback(() => {
    // Khali filters params mein nahi jaate
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
    return api.get('/bookings', { params }).then((r) => setBookings(r.data))
  }, [filters])

  const loadApps = useCallback(
    () => api.get('/providers', { params: appFilter ? { status: appFilter } : {} }).then((r) => setApps(r.data)),
    [appFilter]
  )

  useEffect(() => { loadStats().catch(() => {}) }, [loadStats])
  useEffect(() => { loadApps().catch(() => {}) }, [loadApps])
  // Search type karte waqt har key par request na jaye (300ms ruk kar)
  useEffect(() => {
    const t = setTimeout(() => loadBookings().catch(() => {}), 300)
    return () => clearTimeout(t)
  }, [loadBookings])

  const refreshAll = () => Promise.all([loadStats(), loadBookings(), loadApps()]).catch(() => {})

  const review = async (id, action) => {
    try {
      await api.patch(`/providers/${id}/review`, { action, reason })
      setRejecting(null)
      setReason('')
      flash('ok', action === 'verify' ? 'Provider verified' : 'Provider rejected')
      await Promise.all([loadApps(), loadStats()])
    } catch (err) {
      flash('err', err.response?.data?.message || 'Action failed')
    }
  }

  // Filtered bookings ka CSV (browser mein hi banta hai)
  const exportCsv = () => {
    const head = ['TrackingNo', 'Service', 'Category', 'Area', 'Customer', 'Provider', 'Status', 'Payment', 'Price']
    const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const rows = bookings.map((b) => [
      b.trackingNo, b.serviceName, b.category, b.area, b.customer?.name, b.provider?.name || '',
      b.status, b.paymentStatus, b.price,
    ])
    const csv = [head, ...rows].map((r) => r.map(cell).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'sahulat-bookings.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const setF = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }))
  const providerCount = stats?.users?.find((u) => u.name === 'provider')?.count || 0

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">Admin dashboard</h1>
          <p className="text-stone-500 mt-1">Welcome, {user.name}. Marketplace ka poora hisaab yahan hai.</p>
        </div>
        <button onClick={refreshAll}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-200 bg-white text-sm font-semibold hover:border-orange-400">
          <RefreshCw size={15} /> Refresh
        </button>
      </motion.div>

      {notice && (
        <p className={`mt-4 text-sm rounded-xl px-4 py-3 border ${
          notice.type === 'ok' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
        }`}>{notice.text}</p>
      )}

      {/* Number cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <div className="rounded-2xl p-5 bg-white border border-stone-200">
          <p className="text-sm text-stone-500">Total bookings</p>
          <p className="text-3xl font-extrabold mt-1">{stats?.totalBookings ?? '-'}</p>
        </div>
        <div className="rounded-2xl p-5 text-white bg-gradient-to-br from-orange-500 via-rose-500 to-pink-500">
          <p className="text-sm opacity-90">Revenue (simulated)</p>
          <p className="text-3xl font-extrabold mt-1">PKR {stats?.revenue ?? '-'}</p>
        </div>
        <div className="rounded-2xl p-5 bg-white border border-stone-200">
          <p className="text-sm text-stone-500">Paid bookings</p>
          <p className="text-3xl font-extrabold mt-1">{stats?.paidBookings ?? '-'}</p>
        </div>
        <div className="rounded-2xl p-5 bg-white border border-stone-200">
          <p className="text-sm text-stone-500">Providers</p>
          <p className="text-3xl font-extrabold mt-1">{providerCount}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mt-4">
        <BarList title="Bookings by status" rows={stats?.byStatus} />
        <BarList title="Bookings by category" rows={stats?.byCategory} />
        <BarList title="Bookings by area" rows={stats?.byArea} />
      </div>

      {/* Provider applications */}
      <div className="mt-10">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-bold text-xl">Provider applications</h2>
          <select className={inp} value={appFilter} onChange={(e) => setAppFilter(e.target.value)}>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
            <option value="">All</option>
          </select>
        </div>
        <div className="mt-3 space-y-3">
          {apps.length === 0 && (
            <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-8 text-center text-stone-400">
              Is filter mein koi application nahi.
            </div>
          )}
          {apps.map((a) => (
            <div key={a._id} className="bg-white border border-stone-200 rounded-2xl p-5">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <p className="font-bold text-lg">{a.user?.name}</p>
                  <p className="text-sm text-stone-500">{a.user?.email} · {a.category} · {a.phone || 'no phone'}</p>
                  {a.bio && <p className="text-sm text-stone-600 mt-1">{a.bio}</p>}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {a.documents?.map((d) => (
                      <a key={d.publicId || d.url} href={d.url} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 border border-orange-200 rounded-lg px-2 py-1 hover:bg-orange-50">
                        <FileText size={13} /> {d.name}
                      </a>
                    ))}
                    {(!a.documents || a.documents.length === 0) && <span className="text-xs text-stone-400">No documents</span>}
                  </div>
                  {a.status === 'rejected' && <p className="text-xs text-rose-600 mt-2">Reason: {a.rejectionReason}</p>}
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${
                  a.status === 'verified' ? 'bg-emerald-100 text-emerald-700' :
                  a.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                }`}>{a.status}</span>
              </div>

              {a.status !== 'verified' && (
                <div className="flex flex-wrap gap-2 mt-4">
                  <button onClick={() => review(a._id, 'verify')} className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-1.5">
                    <BadgeCheck size={15} /> Verify
                  </button>
                  {a.status === 'pending' && rejecting !== a._id && (
                    <button onClick={() => { setRejecting(a._id); setReason('') }}
                      className="px-4 py-2 text-sm rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-semibold inline-flex items-center gap-1.5">
                      <XCircle size={15} /> Reject
                    </button>
                  )}
                </div>
              )}
              {rejecting === a._id && (
                <div className="flex flex-wrap gap-2 mt-3">
                  <input className={`${inp} flex-1 min-w-48`} placeholder="Reject ki reason (zaroori)" value={reason}
                    onChange={(e) => setReason(e.target.value)} />
                  <button onClick={() => review(a._id, 'reject')} disabled={!reason.trim()}
                    className="px-4 py-2 text-sm rounded-xl bg-red-600 text-white font-semibold disabled:opacity-50">
                    Confirm reject
                  </button>
                  <button onClick={() => setRejecting(null)} className="px-3 py-2 text-sm text-stone-500">Cancel</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bookings with filters */}
      <div className="mt-10">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-bold text-xl">All bookings ({bookings.length})</h2>
          <button onClick={exportCsv} disabled={bookings.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-200 bg-white text-sm font-semibold hover:border-orange-400 disabled:opacity-50">
            <Download size={15} /> Export CSV
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input className={`${inp} pl-9`} placeholder="Tracking no. (SH-2026-...)" value={filters.q} onChange={setF('q')} />
          </div>
          <select className={inp} value={filters.status} onChange={setF('status')}>
            <option value="">All status</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className={inp} value={filters.category} onChange={setF('category')}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className={inp} value={filters.area} onChange={setF('area')}>
            <option value="">All areas</option>
            {AREAS.map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>

        <div className="mt-3 bg-white border border-stone-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-stone-500 text-left">
              <tr>
                {['Tracking', 'Service', 'Area', 'Customer', 'Provider', 'Status', 'Payment', 'Price'].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-stone-400">Koi booking nahi mili.</td></tr>
              )}
              {bookings.map((b) => (
                <tr key={b._id} className="border-t border-stone-100">
                  <td className="px-4 py-3 font-bold text-orange-600 whitespace-nowrap">{b.trackingNo}</td>
                  <td className="px-4 py-3">{b.serviceName}<span className="block text-xs text-stone-400">{b.category}</span></td>
                  <td className="px-4 py-3">{b.area}</td>
                  <td className="px-4 py-3">{b.customer?.name}</td>
                  <td className="px-4 py-3">{b.provider?.name || '-'}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3">{b.paymentStatus}</td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">PKR {b.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
