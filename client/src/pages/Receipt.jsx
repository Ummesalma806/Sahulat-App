import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowLeft, Printer } from 'lucide-react'
import api from '../api/axios'
import Logo from '../components/Logo'
import { useAuth, homePath } from '../context/AuthContext'

export default function Receipt() {
  const { bookingId } = useParams()
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/payments/receipt/${bookingId}`)
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.message || 'Receipt load nahi hui'))
  }, [bookingId])

  const Row = ({ label, value }) => (
    <div className="flex justify-between py-2.5 border-b border-stone-100 text-sm">
      <span className="text-stone-500">{label}</span>
      <span className="font-semibold text-right">{value}</span>
    </div>
  )

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <Link to={homePath(user.role)} className="print:hidden inline-flex items-center gap-1 text-sm text-stone-500 hover:text-orange-600 mb-4">
        <ArrowLeft size={16} /> Back
      </Link>
      {error && <p className="bg-red-50 text-red-600 rounded-xl p-4 text-sm">{error}</p>}
      {data && (
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          className="relative bg-white rounded-3xl shadow-xl border border-stone-200 p-8 overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-orange-500 via-rose-500 to-pink-500" />
          <div className="flex items-center justify-between">
            <Logo />
            <motion.span initial={{ scale: 2, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: -8, opacity: 1 }}
              transition={{ delay: 0.4, type: 'spring' }}
              className="border-2 border-emerald-500 text-emerald-600 font-extrabold px-3 py-1 rounded-lg tracking-widest">
              PAID
            </motion.span>
          </div>
          <h1 className="text-2xl font-extrabold mt-6">Payment Receipt</h1>
          <p className="text-stone-500 text-sm">{data.payment.receiptNo}</p>

          <div className="mt-5">
            <Row label="Tracking no." value={data.booking.trackingNo} />
            <Row label="Service" value={data.booking.serviceName} />
            <Row label="Category" value={data.booking.category} />
            <Row label="Area" value={data.booking.area} />
            <Row label="Customer" value={data.booking.customer?.name} />
            <Row label="Provider" value={data.booking.provider?.name || '-'} />
            <Row label="Date" value={new Date(data.payment.createdAt).toLocaleString()} />
            <Row label="Payment method" value="Sahulat Wallet" />
          </div>
          <div className="flex justify-between items-center mt-5">
            <span className="text-stone-500">Total paid</span>
            <span className="text-3xl font-extrabold gradient-text">PKR {data.payment.amount}</span>
          </div>
          <div className="mt-6 flex items-center gap-4 rounded-2xl bg-stone-50 border border-stone-200 p-4">
            <QRCodeSVG value={`${window.location.origin}/track/${data.booking.trackingNo}`} size={96} />
            <div className="text-sm">
              <p className="font-bold">Scan to track</p>
              <p className="text-stone-500 text-xs mt-0.5">
                Public page: sirf status dikhta hai, private info nahi.
              </p>
            </div>
          </div>
          <button onClick={() => window.print()}
            className="print:hidden btn-primary mt-6 w-full py-3 inline-flex items-center justify-center gap-2">
            <Printer size={18} /> Print receipt
          </button>
        </motion.div>
      )}
    </div>
  )
}
