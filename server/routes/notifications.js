import express from 'express'
import Notification from '../models/Notification.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
router.use(protect)

// Meri notifications + unread count
router.get('/', async (req, res) => {
  const items = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50)
  const unread = await Notification.countDocuments({ user: req.user._id, read: false })
  res.json({ unread, items })
})

// Sab read mark karo (ye route /:id se pehle hona zaroori hai)
router.patch('/read-all', async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true })
  res.json({ unread: 0 })
})

// Ek read mark karo (ownership: sirf apni)
router.patch('/:id/read', async (req, res) => {
  try {
    const n = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { new: true }
    )
    if (!n) return res.status(404).json({ message: 'Notification not found' })
    res.json(n)
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' })
  }
})

export default router
