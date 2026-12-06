import { useCallback, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { AnimatePresence, motion } from 'framer-motion'
import { BadgeCheck, ChevronDown, Clock, MapPin, ShieldAlert, Upload } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useLive } from '../context/SocketContext'
import StatusBadge from '../components/StatusBadge'
import StatusTimeline from '../components/StatusTimeline'
import { GROUPS } from '../constants'

const inp =
  'w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15'

// Provider ke agle status ka button
const NEXT = {
  Accepted: { to: 'On the way', label: 'Start: On the way' },
  'On the way': { to: 'In Progress', label: 'Start work' },
  'In Progress': { to: 'Completed', label: 'Mark completed' },
}

export default function ProviderHome() {
  const { user } = useAuth()
  const { socket } = useLive()
  const [profile, setProfile] = useState(undefined) // undefined = loading, null = apply nahi kiya
  const [bookings, setBookings] = useState([])
  const [tab, setTab] = useState('open')
  const [open, setOpen] = useState(null)
  const [notice, setNotice] = useState(null)
  const [files, setFiles] = useState([])
  const { register, handleSubmit, formState: { isSubmitting } } = useForm()

  const flash = (type, text) => {
    setNotice({ type, text })
    setTimeout(() => setNotice(null), 3500)
  }

  const loadProfile = useCallback(
    () => api.get('/providers/me').then((r) => setProfile(r.data)).catch(() => setProfile(null)),
    []
  )
  const loadJobs = useCallback(() => api.get('/bookings').then((r) => setBookings(r.data)), [])

  useEffect(() => {
    loadProfile()
    loadJobs().catch(() => {})
  }, [loadProfile, loadJobs])

  // Live: naya job ya status change (notification) aaye to list + profile dobara load
  useEffect(() => {
    if (!socket) return
    const refresh = () => {
      loadJobs().catch(() => {})
      loadProfile()
    }
    socket.on('booking:update', refresh)
    socket.on('notification', refresh)
    return () => {
      socket.off('booking:update', refresh)
      socket.off('notification', refresh)
    }
  }, [socket, loadJobs, loadProfile])

  const verified = profile?.status === 'verified'
  const isMine = (b) => b.provider && String(b.provider._id) === String(user.id)
  const openJobs = bookings.filter((b) => b.status === 'Requested' && !b.provider)
  const myJobs = bookings.filter(isMine)
  const shown = tab === 'open' ? openJobs : myJobs
  const active = myJobs.filter((b) => !['Completed', 'Cancelled'].includes(b.status)).length
  const earned = myJobs.filter((b) => b.status === 'Completed' && b.paymentStatus === 'Paid')
    .reduce((sum, b) => sum + b.price, 0)

  const changeStatus = async (b, status) => {
    try {
      await api.patch(`/bookings/${b._id}/status`, { status })
      await loadJobs()
      if (status === 'Accepted') setTab('mine')
    } catch (err) {
      flash('err', err.response?.data?.message || 'Update failed')
      loadJobs().catch(() => {})
    }
  }

  const onApply = async (data) => {
    if (files.length < 1) return flash('err', 'Kam az kam 1 document lagao')
    // Files bhejne ke liye FormData (JSON nahi)
    const fd = new FormData()
    fd.append('phone', data.phone || '')
    fd.append('category', data.category)
    fd.append('bio', data.bio || '')
    files.forEach((f) => fd.append('documents', f))
    try {
      await api.post('/providers/apply', fd)
      setFiles([])
      await loadProfile()
      flash('ok', 'Application submit ho gayi')
    } catch (err) {
      flash('err', err.response?.data?.message || 'Apply failed')
    }
  }

  const onPickFiles = (e) => {
    const picked = Array.from(e.target.files || [])
    if (picked.length > 3) flash('err', 'Max 3 files')
    setFiles(picked.slice(0, 3))
  }

  const showForm = profile === null || profile?.status === 'rejected'

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-extrabold">Hello, {user.name} 👋</h1>
        <p className="text-stone-500 mt-1">New jobs live aate hain. Accept karo aur status update karte raho.</p>
      </motion.div>

      <AnimatePresence>
        {notice && (
          <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={`mt-4 text-sm rounded-xl px-4 py-3 border ${
              notice.type === 'ok' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
            }`}>
            {notice.text}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Verification status */}
      {profile !== undefined && (
        <div className={`mt-6 rounded-2xl p-5 border flex items-start gap-3 ${
          verified ? 'bg-emerald-50 border-emerald-100' :
          profile?.status === 'pending' ? 'bg-amber-50 border-amber-100' : 'bg-rose-50 border-rose-100'
        }`}>
          {verified && <BadgeCheck className="text-emerald-600 shrink-0" />}
          {profile?.status === 'pending' && <Clock className="text-amber-600 shrink-0" />}
          {(profile === null || profile?.status === 'rejected') && <ShieldAlert className="text-rose-600 shrink-0" />}
          <div>
            {verified && <p className="font-bold text-emerald-700">Verified provider</p>}
            {profile?.status === 'pending' && (
              <p className="font-bold text-amber-700">Application pending: admin review ka intezar</p>
            )}
            {profile?.status === 'rejected' && (
              <>
                <p className="font-bold text-rose-700">Application rejected</p>
                <p className="text-sm text-rose-600">Reason: {profile.rejectionReason}. Dobara apply kar sakte ho.</p>
              </>
            )}
            {profile === null && (
              <p className="font-bold text-rose-700">Pehle apply karo. Jobs accept karne ke liye verified hona zaroori hai.</p>
            )}
          </div>
        </div>
      )}

      {/* Apply form */}
      {showForm && (
        <motion.form onSubmit={handleSubmit(onApply)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="mt-6 bg-white border border-stone-200 rounded-2xl p-6 grid sm:grid-cols-2 gap-3">
          <h2 className="sm:col-span-2 font-bold text-lg flex items-center gap-2">
            <Upload size={18} className="text-orange-500" /> Provider application
          </h2>
          <select className={inp} {...register('category', { required: true })}>
            <option value="">Category</option>
            {Object.entries(GROUPS).map(([group, cats]) => (
              <optgroup key={group} label={group}>
                {cats.map((c) => <option key={c}>{c}</option>)}
              </optgroup>
            ))}
          </select>
          <input className={inp} placeholder="Phone" {...register('phone')} />
          <input className={`${inp} sm:col-span-2`} placeholder="Short bio (optional)" {...register('bio')} />
          <div className="sm:col-span-2">
            <label className="block text-sm text-stone-500 mb-1">Documents (CNIC / certificate), max 3, image ya PDF, 5MB tak</label>
            <input type="file" multiple accept="image/*,application/pdf" onChange={onPickFiles}
              className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-semibold file:text-orange-700" />
            {files.length > 0 && <p className="text-xs text-stone-500 mt-1">{files.map((f) => f.name).join(', ')}</p>}
          </div>
          <button disabled={isSubmitting} className="btn-primary sm:col-span-2 py-3">
            {isSubmitting ? 'Uploading...' : 'Submit application'}
          </button>
        </motion.form>
      )}

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        <div className="rounded-2xl p-5 bg-white border border-stone-200">
          <p className="text-sm text-stone-500">Open jobs</p>
          <p className="text-3xl font-extrabold mt-1">{openJobs.length}</p>
        </div>
        <div className="rounded-2xl p-5 bg-white border border-stone-200">
          <p className="text-sm text-stone-500">My active jobs</p>
          <p className="text-3xl font-extrabold mt-1">{active}</p>
        </div>
        <div className="rounded-2xl p-5 text-white bg-gradient-to-br from-orange-500 via-rose-500 to-pink-500">
          <p className="text-sm opacity-90">Earned (paid + completed)</p>
          <p className="text-3xl font-extrabold mt-1">PKR {earned}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mt-8">
        {[['open', `Open jobs (${openJobs.length})`], ['mine', `My jobs (${myJobs.length})`]].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
              tab === k ? 'bg-stone-900 text-white border-stone-900' : 'bg-white border-stone-200 text-stone-600 hover:border-orange-400'
            }`}>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        {shown.length === 0 && (
          <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-10 text-center text-stone-400">
            {tab === 'open' ? 'Abhi koi naya job nahi. Naya aate hi yahan live dikhega.' : 'Abhi koi job accept nahi ki.'}
          </div>
        )}
        {shown.map((b) => {
          const isOpen = open === b._id
          const next = isMine(b) ? NEXT[b.status] : null
          return (
            <motion.div key={b._id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-stone-200 rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-xs font-bold tracking-wider text-orange-600">{b.trackingNo}</p>
                  <h3 className="font-bold text-lg">{b.serviceName}</h3>
                  <p className="text-sm text-stone-500 flex items-center gap-1">
                    {b.category} · <MapPin size={13} /> {b.area}{b.address ? `, ${b.address}` : ''}
                  </p>
                  {b.notes && <p className="text-sm text-stone-500 mt-1">Note: {b.notes}</p>}
                  <p className="text-sm text-stone-600 mt-1">Customer: <b>{b.customer?.name}</b></p>
                </div>
                <div className="text-right">
                  <StatusBadge status={b.status} />
                  <p className="font-extrabold mt-2">PKR {b.price}</p>
                  <p className={`text-xs font-semibold ${b.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-stone-400'}`}>
                    {b.paymentStatus}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                {b.status === 'Requested' && !b.provider && (
                  <button onClick={() => changeStatus(b, 'Accepted')} disabled={!verified}
                    title={verified ? '' : 'Verified hone ke baad accept kar sakte ho'}
                    className="btn-primary px-4 py-2 text-sm">
                    Accept job
                  </button>
                )}
                {next && (
                  <button onClick={() => changeStatus(b, next.to)} className="btn-primary px-4 py-2 text-sm">
                    {next.label}
                  </button>
                )}
                {isMine(b) && b.status === 'Accepted' && (
                  <button onClick={() => changeStatus(b, 'Cancelled')}
                    className="px-4 py-2 text-sm rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-semibold">
                    Cancel
                  </button>
                )}
                <button onClick={() => setOpen(isOpen ? null : b._id)}
                  className="px-3 py-2 text-sm text-stone-500 hover:text-stone-900 inline-flex items-center gap-1 ml-auto">
                  History <ChevronDown size={15} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>

              <AnimatePresence>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <StatusTimeline history={b.statusHistory} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
