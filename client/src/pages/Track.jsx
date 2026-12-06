import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, MapPin, ShieldCheck, XCircle } from 'lucide-react'
import api from '../api/axios'
import Logo from '../components/Logo'
import StatusBadge from '../components/StatusBadge'

const FLOW = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed']

// PUBLIC tracking page: login ke bagair, QR scan se khulta hai
export default function Track() {
  const { trackingNo } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/public/track/${trackingNo}`)
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.message || 'Server se connect nahi ho raha'))
  }, [trackingNo])

  const cancelled = data?.status === 'Cancelled'
  const current = data ? FLOW.indexOf(data.status) : -1

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-8">
      <div className="max-w-md mx-auto">
        <div className="flex justify-center mb-6"><Logo /></div>

        {error && <p className="bg-red-50 text-red-600 text-sm rounded-xl p-4 text-center">{error}</p>}

        {data && (
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
            className="relative bg-white rounded-3xl shadow-xl border border-stone-200 p-7 overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-orange-500 via-rose-500 to-pink-500" />
            <p className="text-xs text-stone-500">Tracking number</p>
            <div className="flex items-center justify-between mt-0.5">
              <h1 className="text-2xl font-extrabold tracking-wide">{data.trackingNo}</h1>
              <StatusBadge status={data.status} />
            </div>
            <p className="mt-3 font-semibold">{data.serviceName}</p>
            <p className="text-sm text-stone-500 flex items-center gap-1">
              {data.category} · <MapPin size={13} /> {data.area}
            </p>

            {cancelled ? (
              <p className="mt-5 flex items-center gap-2 text-sm bg-stone-100 text-stone-600 rounded-xl p-3">
                <XCircle size={18} /> Ye booking cancel ho chuki hai.
              </p>
            ) : (
              <ul className="mt-6 space-y-3">
                {FLOW.map((s, i) => {
                  const done = i <= current
                  const at = data.history.find((h) => h.status === s)?.at
                  return (
                    <motion.li key={s} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * i }} className="flex items-center gap-3">
                      <span className={`grid place-items-center w-6 h-6 rounded-full ${done ? 'bg-orange-500' : 'bg-stone-200'}`}>
                        {done && <Check size={14} className="text-white" />}
                      </span>
                      <span className={`text-sm ${done ? 'font-semibold text-stone-900' : 'text-stone-400'}`}>{s}</span>
                      {at && <span className="ml-auto text-xs text-stone-400">{new Date(at).toLocaleString()}</span>}
                    </motion.li>
                  )
                })}
              </ul>
            )}

            <p className="mt-6 flex items-center gap-1.5 text-xs text-stone-400">
              <ShieldCheck size={14} /> Public view: sirf status dikhta hai. Naam, price aur address private hain.
            </p>
          </motion.div>
        )}

        <p className="text-center mt-6 text-sm text-stone-500">
          <Link to="/" className="text-orange-600 font-semibold">Sahulat</Link> · One app for everyday services
        </p>
      </div>
    </div>
  )
}
