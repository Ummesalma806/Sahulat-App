import express from 'express'
import Booking from '../models/Booking.js'
import Payment from '../models/Payment.js'
import User from '../models/User.js'
import { protect, authorize } from '../middleware/auth.js'
import { escapeRegex } from '../utils/catalog.js'

const router = express.Router()
router.use(protect, authorize('admin')) // sirf admin

// Dashboard numbers: status, category, area, revenue
router.get('/stats', async (req, res) => {
  try {
    const group = (field) => [
      { $group: { _id: `$${field}`, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]
    const [byStatus, byCategory, byArea, revenueAgg, totalBookings, users] = await Promise.all([
      Booking.aggregate(group('status')),
      Booking.aggregate(group('category')),
      Booking.aggregate(group('area')),
      Payment.aggregate([{ $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
      Booking.countDocuments(),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    ])
    const rename = (arr) => arr.map((x) => ({ name: x._id, count: x.count }))
    res.json({
      totalBookings,
      revenue: revenueAgg[0]?.total || 0, // simulated
      paidBookings: revenueAgg[0]?.count || 0,
      byStatus: rename(byStatus),
      byCategory: rename(byCategory),
      byArea: rename(byArea),
      users: rename(users),
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Users ki list (?role=provider&q=ali)
router.get('/users', async (req, res) => {
  const filter = {}
  if (req.query.role) filter.role = req.query.role
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i')
    filter.$or = [{ name: rx }, { email: rx }]
  }
  const users = await User.find(filter).select('-password').sort({ createdAt: -1 })
  res.json(users)
})

export default router
