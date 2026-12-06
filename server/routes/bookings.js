import express from 'express'
import Booking from '../models/Booking.js'
import Counter from '../models/Counter.js'
import User from '../models/User.js'
import ProviderProfile from '../models/ProviderProfile.js'
import { CATALOG, AREAS, escapeRegex } from '../utils/catalog.js'
import { protect, authorize } from '../middleware/auth.js'
import { notifyUser, emitBookingUpdate } from '../utils/notify.js'

const router = express.Router()
router.use(protect) // har route par login zaroori

// Allowed status changes (order force karta hai)
const TRANSITIONS = {
  Requested: ['Accepted', 'Cancelled'],
  Accepted: ['On the way', 'Cancelled'],
  'On the way': ['In Progress'],
  'In Progress': ['Completed'],
  Completed: [],
  Cancelled: [],
}

// SH-2026-0001 banata hai. $inc atomic hai, to do bookings ka number same nahi hoga.
const nextTrackingNo = async () => {
  const c = await Counter.findOneAndUpdate(
    { _id: 'booking' },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  )
  return `SH-2026-${String(c.seq).padStart(4, '0')}`
}

// Kaun kaun si booking dekh sakta hai (ownership)
const canView = (b, u) =>
  u.role === 'admin' ||
  String(b.customer._id || b.customer) === String(u._id) ||
  (b.provider && String(b.provider._id || b.provider) === String(u._id)) ||
  (u.role === 'provider' && b.status === 'Requested' && !b.provider)

// 1. Customer booking banata hai
router.post('/', authorize('customer'), async (req, res) => {
  try {
    const { category, serviceName, area, address, notes } = req.body
    // Price server ke catalog se aata hai, body se nahi
    const price = CATALOG[category]?.[serviceName]
    if (!price) return res.status(400).json({ message: 'Invalid category or service' })
    if (!AREAS.includes(area)) return res.status(400).json({ message: 'Invalid area' })
    const booking = await Booking.create({
      trackingNo: await nextTrackingNo(),
      customer: req.user._id,
      category, serviceName, area, address, notes, price,
      statusHistory: [{ status: 'Requested', changedBy: req.user._id, role: 'customer', note: 'Booking created' }],
    })
    // Sab providers ko new-job alert (DB + live)
    // Sirf us category ke verified providers ko alert
    const providers = await ProviderProfile.find({ status: 'verified', category }).select('user')
    await Promise.all(
      providers.map((p) =>
        notifyUser(p.user, {
          type: 'new_job',
          title: 'New job',
          message: `${booking.trackingNo}: ${booking.serviceName} in ${booking.area}`,
          booking: booking._id,
        })
      )
    )
    res.status(201).json(booking)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 2. List: role ke hisaab se
router.get('/', async (req, res) => {
  try {
    const { status, category, area, q } = req.query
    const filter = {}
    if (req.user.role === 'customer') filter.customer = req.user._id
    if (req.user.role === 'provider') {
      // Apne jobs + sirf apni category ke open jobs (sirf verified provider ko)
      const profile = await ProviderProfile.findOne({ user: req.user._id, status: 'verified' })
      filter.$or = [{ provider: req.user._id }]
      if (profile) filter.$or.push({ status: 'Requested', provider: null, category: profile.category })
    }
    if (status) filter.status = status
    if (category) filter.category = category
    if (area) filter.area = area
    if (q) filter.trackingNo = new RegExp(escapeRegex(q), 'i')
    const bookings = await Booking.find(filter)
      .populate('customer', 'name email')
      .populate('provider', 'name email')
      .sort({ createdAt: -1 })
    res.json(bookings)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 3. Ek booking (history ke saath)
router.get('/:id', async (req, res) => {
  try {
    const b = await Booking.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('provider', 'name email')
    if (!b) return res.status(404).json({ message: 'Booking not found' })
    if (!canView(b, req.user)) return res.status(403).json({ message: 'Not your booking' })
    res.json(b)
  } catch (err) {
    res.status(400).json({ message: 'Invalid booking id' })
  }
})

// 4. Status change
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, note } = req.body
    const b = await Booking.findById(req.params.id)
    if (!b) return res.status(404).json({ message: 'Booking not found' })

    const role = req.user.role
    const isOwnerCustomer = String(b.customer) === String(req.user._id)
    const isAssignedProvider = b.provider && String(b.provider) === String(req.user._id)

    // Role + ownership rules
    if (role === 'customer') {
      if (!isOwnerCustomer) return res.status(403).json({ message: 'Not your booking' })
      if (status !== 'Cancelled') return res.status(403).json({ message: 'Customer can only cancel' })
    } else if (role === 'provider') {
      const isAccept = status === 'Accepted' && b.status === 'Requested' && !b.provider
      if (!isAccept && !isAssignedProvider) {
        return res.status(403).json({ message: 'Not your job' })
      }
      // Sirf verified provider job accept kar sakta hai
      if (isAccept) {
        const profile = await ProviderProfile.findOne({ user: req.user._id, status: 'verified' })
        if (!profile) return res.status(403).json({ message: 'Only verified providers can accept jobs' })
        if (profile.category !== b.category) {
          return res.status(403).json({ message: 'This job is not in your category' })
        }
      }
    } // admin: sab kar sakta hai

    // Valid order check
    if (!TRANSITIONS[b.status]?.includes(status)) {
      return res.status(400).json({ message: `Cannot change ${b.status} to ${status}` })
    }

    const entry = { status, changedBy: req.user._id, role, note }
    const update = { $set: { status }, $push: { statusHistory: entry } }
    let query = { _id: b._id, status: b.status }
    if (status === 'Accepted') {
      update.$set.provider = req.user._id
      query.provider = null // do providers ek sath accept karein to sirf ek jeete
    }
    const updated = await Booking.findOneAndUpdate(query, update, { new: true })
    if (!updated) return res.status(409).json({ message: 'Booking already changed, refresh' })

    // Paid booking cancel hui to wallet mein paise wapas (sirf ek baar, atomic)
    if (status === 'Cancelled') {
      const refunded = await Booking.findOneAndUpdate(
        { _id: updated._id, paymentStatus: 'Paid' },
        { paymentStatus: 'Refunded' },
        { new: true }
      )
      if (refunded) {
        await User.updateOne({ _id: updated.customer }, { $inc: { walletBalance: updated.price } })
        updated.paymentStatus = 'Refunded'
      }
    }

    // Customer ko notification + live update
    await notifyUser(updated.customer, {
      type: 'status_change',
      title: `Booking ${updated.status}`,
      message: `${updated.trackingNo} is now ${updated.status}`,
      booking: updated._id,
    })
    emitBookingUpdate(updated.customer, updated)
    // Provider ko bhi batao agar customer/admin ne cancel kiya
    if (updated.provider && String(updated.provider) !== String(req.user._id)) {
      await notifyUser(updated.provider, {
        type: 'status_change',
        title: `Booking ${updated.status}`,
        message: `${updated.trackingNo} is now ${updated.status}`,
        booking: updated._id,
      })
      emitBookingUpdate(updated.provider, updated)
    }
    res.json(updated)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
