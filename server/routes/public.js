import express from 'express'
import Booking from '../models/Booking.js'

const router = express.Router()

// PUBLIC route (login nahi chahiye): QR scan karne par limited info
// Dhyan: price, naam, address, notes, ids kuch bhi nahi bhejte
router.get('/track/:trackingNo', async (req, res) => {
  try {
    const trackingNo = String(req.params.trackingNo).toUpperCase()
    if (!/^SH-\d{4}-\d{4,}$/.test(trackingNo)) {
      return res.status(400).json({ message: 'Invalid tracking number' })
    }
    const b = await Booking.findOne({ trackingNo }).select(
      'trackingNo status serviceName category area createdAt updatedAt statusHistory.status statusHistory.at'
    )
    if (!b) return res.status(404).json({ message: 'Tracking number not found' })

    res.json({
      trackingNo: b.trackingNo,
      status: b.status,
      serviceName: b.serviceName,
      category: b.category,
      area: b.area,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
      history: b.statusHistory.map((h) => ({ status: h.status, at: h.at })),
    })
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' })
  }
})

export default router
