import express from 'express'
import Booking from '../models/Booking.js'
import Payment from '../models/Payment.js'
import User from '../models/User.js'
import { protect, authorize } from '../middleware/auth.js'
import { notifyUser } from '../utils/notify.js'

const router = express.Router()
router.use(protect)

// Mera wallet balance
router.get('/wallet', async (req, res) => {
  const u = await User.findById(req.user._id).select('walletBalance')
  res.json({ walletBalance: u.walletBalance })
})

// Demo ke liye simulated top-up (asli paise nahi)
router.post('/wallet/topup', authorize('customer'), async (req, res) => {
  const amount = Number(req.body.amount)
  if (!amount || amount <= 0 || amount > 100000) {
    return res.status(400).json({ message: 'Amount 1 se 100000 ke beech do' })
  }
  const u = await User.findByIdAndUpdate(req.user._id, { $inc: { walletBalance: amount } }, { new: true })
  res.json({ walletBalance: u.walletBalance })
})

// Booking ki payment (Idempotency-Key header zaroori)
router.post('/pay', authorize('customer'), async (req, res) => {
  try {
    const key = req.headers['idempotency-key']
    const { bookingId } = req.body
    if (!key) return res.status(400).json({ message: 'Idempotency-Key header required' })
    if (!bookingId) return res.status(400).json({ message: 'bookingId required' })

    // 1) Same key pehle use ho chuki? To purani payment wapas do, dobara charge nahi
    const existing = await Payment.findOne({ idempotencyKey: key, customer: req.user._id })
    if (existing) return res.json({ payment: existing, duplicate: true })

    // 2) Booking claim karo (atomic): sirf apni, Unpaid, aur Cancelled nahi
    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, customer: req.user._id, paymentStatus: 'Unpaid', status: { $ne: 'Cancelled' } },
      { paymentStatus: 'Paid' },
      { new: true }
    )
    if (!booking) {
      // shayad parallel retry ne abhi pay kar diya ho
      const again = await Payment.findOne({ idempotencyKey: key, customer: req.user._id })
      if (again) return res.json({ payment: again, duplicate: true })
      return res.status(409).json({ message: 'Booking not found, already paid, or cancelled' })
    }

    // 3) Wallet se paise kaato (atomic): balance kam ho to kuch nahi katega
    const debited = await User.findOneAndUpdate(
      { _id: req.user._id, walletBalance: { $gte: booking.price } },
      { $inc: { walletBalance: -booking.price } },
      { new: true }
    )
    if (!debited) {
      await Booking.updateOne({ _id: booking._id }, { paymentStatus: 'Unpaid' }) // wapas
      return res.status(402).json({ message: 'Insufficient wallet balance' })
    }

    // 4) Payment record + receipt number
    const payment = await Payment.create({
      idempotencyKey: key,
      booking: booking._id,
      customer: req.user._id,
      amount: booking.price,
      receiptNo: `RC-${booking.trackingNo}`,
    })

    if (booking.provider) {
      await notifyUser(booking.provider, {
        type: 'payment',
        title: 'Payment received',
        message: `${booking.trackingNo} paid (PKR ${booking.price})`,
        booking: booking._id,
      })
    }
    res.status(201).json({ payment, walletBalance: debited.walletBalance, duplicate: false })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Receipt (customer, assigned provider, ya admin)
router.get('/receipt/:bookingId', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .populate('customer', 'name email')
      .populate('provider', 'name email')
    if (!booking) return res.status(404).json({ message: 'Booking not found' })
    const uid = String(req.user._id)
    const allowed =
      req.user.role === 'admin' ||
      String(booking.customer._id) === uid ||
      (booking.provider && String(booking.provider._id) === uid)
    if (!allowed) return res.status(403).json({ message: 'Not your booking' })

    const payment = await Payment.findOne({ booking: booking._id })
    if (!payment) return res.status(404).json({ message: 'No payment yet' })
    res.json({ payment, booking })
  } catch (err) {
    res.status(400).json({ message: 'Invalid booking id' })
  }
})

export default router
