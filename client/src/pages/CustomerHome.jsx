import { useCallback, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BadgeCheck, ChevronDown, CreditCard, FileText, MapPin, Plus, Wallet, XCircle } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useLive } from '../context/SocketContext'
import StatusBadge from '../components/StatusBadge'
import StatusTimeline from '../components/StatusTimeline'
import { AREAS, CATALOG, GROUPS } from '../constants'

const inp =
  'w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15'

export default function CustomerHome() {
  const { user, refreshUser } = useAuth()
  const { socket } = useLive()
  const [bookings, setBookings] = useState([])
  const [verified, setVerified] = useState(new Set())
  const [open, setOpen] = useState(null)
  const [notice, setNotice] = useState(null)
  const payKeys = useRef({}) // har booking ki idempotency key

  const { register, handleSubmit, watch, setValue, reset, formState: { isSubmitting } } = useForm()
  const category = watch('category')

  const flashTimer = useRef(null)
  const flash = (type, text) => {
    clearTimeout(flashTimer.current)
    setNotice({ type, text })
    flashTimer.current = setTimeout(() => setNotice(null), 3500)
  }
  useEffect(() => () => clearTimeout(flashTimer.current), [])

  const load = useCallback(async () => {
    const res = await api.get('/bookings')
    setBookings(res.data)
  }, [])

  useEffect(() => {
    load().catch(() => {})
    api.get('/providers/verified')
      .then((r) => setVerified(new Set(r.data.map((p) => String(p.userId)))))
      .catch(() => {})
  }, [load])

  // Live: booking badle to list dobara load ho
  useEffect(() => {
    if (!socket) return
    const onUpdate = () => load().catch(() => {})
    socket.on('booking:update', onUpdate)
    return () => socket.off('booking:update', onUpdate)
  }, [socket, load])

  const priceOf = (cat, name) => CATALOG[cat]?.find((s) => s.name === name)?.price ?? ''

  const onCreate = async (data) => {
    try {
      await api.post('/bookings', { ...data, price: priceOf(data.category, data.serviceName) })
      reset({ category: '', serviceName: '', area: '', address: '', notes: '', price: '' })
      await load()
      flash('ok', 'Booking created')
    } catch (err) {
      flash('err', err.response?.data?.message || 'Booking failed')
    }
  }

  const cancel = async (b) => {
    try {
      await api.patch(`/bookings/${b._id}/status`, { status: 'Cancelled', note: 'Cancelled by customer' })
      await load()
    } catch (err) {
      flash('err', err.response?.data?.message || 'Cancel failed')
    }
  }

  // Same booking par retry ho to same key jati hai, is liye double charge nahi hota
  const pay = async (b) => {
    if (!payKeys.current[b._id]) payKeys.current[b._id] = crypto.randomUUID()
    try {
      await api.post('/payments/pay', { bookingId: b._id },
        { headers: { 'Idempotency-Key': payKeys.current[b._id] } })
      delete payKeys.current[b._id]
      await Promise.all([load(), refreshUser()])
      flash('ok', 'Payment successful')
    } catch (err) {
      flash('err', err.response?.data?.message || 'Payment failed')
    }
  }

  const topUp = async () => {
    try {
      await api.post('/payments/wallet/topup', { amount: 1000 })
      await refreshUser()
      flash('ok', 'PKR 1000 added to wallet')
    } catch (err) {
      flash('err', err.response?.data?.message || 'Top-up failed')
    }
  }

  const active = bookings.filter((b) => !['Completed', 'Cancelled'].includes(b.status)).length
  const done = bookings.filter((b) => b.status === 'Completed').length

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-extrabold">Hello, {user.name} 👋</h1>
        <p className="text-stone-500 mt-1">Book a service and track it live.</p>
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

      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        <div className="sm:col-span-1 rounded-2xl p-5 text-white bg-gradient-to-br from-orange-500 via-rose-500 to-pink-500 shadow-lg shadow-orange-500/20">
          <p className="text-sm opacity-90 flex items-center gap-1.5"><Wallet size={16} /> Wallet balance</p>
          <p className="text-3xl font-extrabold mt-1">PKR {user.walletBalance}</p>
          <button onClick={topUp} className="mt-3 text-xs font-bold bg-white/20 hover:bg-white/30 rounded-lg px-3 py-1.5 transition">
            + Add PKR 1000 (demo)
          </button>
        </div>
        <div className="rounded-2xl p-5 bg-white border border-stone-200">
          <p className="text-sm text-stone-500">Active bookings</p>
          <p className="text-3xl font-extrabold mt-1">{active}</p>
        </div>
        <div className="rounded-2xl p-5 bg-white border border-stone-200">
          <p className="text-sm text-stone-500">Completed</p>
          <p className="text-3xl font-extrabold mt-1">{done}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        {/* Booking form */}
        <motion.form onSubmit={handleSubmit(onCreate)} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-1 bg-white border border-stone-200 rounded-2xl p-6 space-y-3 h-fit">
          <h2 className="font-bold text-lg flex items-center gap-2"><Plus size={18} className="text-orange-500" /> New booking</h2>
          <select className={inp} {...register('category', {
            required: true,
            onChange: () => { setValue('serviceName', ''); setValue('price', '') },
          })}>
            <option value="">Category</option>
            {Object.entries(GROUPS).map(([group, cats]) => (
              <optgroup key={group} label={group}>
                {cats.map((c) => <option key={c}>{c}</option>)}
              </optgroup>
            ))}
          </select>
          <select className={inp} {...register('serviceName', {
            required: true,
            onChange: (e) => setValue('price', priceOf(category, e.target.value)),
          })}>
            <option value="">Service</option>
            {(CATALOG[category] || []).map((s) => <option key={s.name}>{s.name}</option>)}
          </select>
          <select className={inp} {...register('area', { required: true })}>
            <option value="">Area</option>
            {AREAS.map((a) => <option key={a}>{a}</option>)}
          </select>
          <input className={inp} placeholder="Address (optional)" {...register('address')} />
          <input className={inp} placeholder="Notes (optional)" {...register('notes')} />
          <input className={`${inp} bg-stone-100 text-stone-500 cursor-not-allowed`} type="number" readOnly tabIndex={-1}
            placeholder="Price (auto, PKR)" {...register('price', { required: true, min: 1 })} />
          <button disabled={isSubmitting} className="btn-primary w-full py-3">
            {isSubmitting ? 'Booking...' : 'Book now'}
          </button>
        </motion.form>

        {/* Bookings list */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-bold text-lg">My bookings</h2>
          {bookings.length === 0 && (
            <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-10 text-center text-stone-400">
              Abhi koi booking nahi. Left side se pehli booking banao.
            </div>
          )}
          <AnimatePresence initial={false}>
            {bookings.map((b) => {
              const isOpen = open === b._id
              const canPay = b.paymentStatus === 'Unpaid' && b.status !== 'Cancelled'
              const canCancel = ['Requested', 'Accepted'].includes(b.status)
              return (
                <motion.div key={b._id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="bg-white border border-stone-200 rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="text-xs font-bold tracking-wider text-orange-600">{b.trackingNo}</p>
                      <h3 className="font-bold text-lg">{b.serviceName}</h3>
                      <p className="text-sm text-stone-500 flex items-center gap-1">
                        {b.category} · <MapPin size={13} /> {b.area}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={b.status} />
                      <p className="font-extrabold mt-2">PKR {b.price}</p>
                      <p className={`text-xs font-semibold ${b.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-stone-400'}`}>
                        {b.paymentStatus}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm mt-3 flex items-center gap-1.5 text-stone-600">
                    Provider:{' '}
                    {b.provider ? (
                      <>
                        <b>{b.provider.name}</b>
                        {verified.has(String(b.provider._id)) && (
                          <span className="inline-flex items-center gap-0.5 text-emerald-600 text-xs font-semibold">
                            <BadgeCheck size={14} /> Verified
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-stone-400">Waiting for a provider...</span>
                    )}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-4">
                    {canPay && (
                      <button onClick={() => pay(b)} className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-1.5">
                        <CreditCard size={15} /> Pay PKR {b.price}
                      </button>
                    )}
                    {b.paymentStatus === 'Paid' && (
                      <Link to={`/receipt/${b._id}`}
                        className="px-4 py-2 text-sm rounded-xl border border-stone-200 hover:border-orange-400 inline-flex items-center gap-1.5 font-semibold">
                        <FileText size={15} /> Receipt
                      </Link>
                    )}
                    {canCancel && (
                      <button onClick={() => cancel(b)}
                        className="px-4 py-2 text-sm rounded-xl border border-red-200 text-red-600 hover:bg-red-50 inline-flex items-center gap-1.5 font-semibold">
                        <XCircle size={15} /> Cancel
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
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
