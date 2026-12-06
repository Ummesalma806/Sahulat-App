import express from 'express'
import multer from 'multer'
import ProviderProfile from '../models/ProviderProfile.js'
import { protect, authorize } from '../middleware/auth.js'
import { uploadBuffer } from '../utils/cloudinary.js'
import { notifyUser } from '../utils/notify.js'

const router = express.Router()
router.use(protect)

// Multer: file memory mein, max 5MB, sirf image ya PDF, max 3 files
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter: (req, file, cb) => {
    const ok = file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf'
    cb(ok ? null : new Error('Only images or PDF allowed'), ok)
  },
})
const uploadDocs = (req, res, next) =>
  upload.array('documents', 3)(req, res, (err) =>
    err ? res.status(400).json({ message: err.message }) : next()
  )

// 1. Provider apply karta hai (form-data: phone, category, bio, documents[])
router.post('/apply', authorize('provider'), uploadDocs, async (req, res) => {
  try {
    const { phone, category, bio } = req.body
    if (!category) return res.status(400).json({ message: 'category required' })
    if (!req.files?.length) return res.status(400).json({ message: 'At least 1 document required' })

    const documents = []
    for (const f of req.files) {
      const r = await uploadBuffer(f.buffer)
      documents.push({ name: f.originalname, url: r.secure_url, publicId: r.public_id })
    }
    const profile = await ProviderProfile.findOneAndUpdate(
      { user: req.user._id },
      { phone, category, bio, documents, status: 'pending', rejectionReason: null },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    )
    res.status(201).json(profile)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 2. Provider apni application dekhta hai
router.get('/me', authorize('provider'), async (req, res) => {
  const profile = await ProviderProfile.findOne({ user: req.user._id })
  res.json(profile) // null ho sakta hai (abhi apply nahi kiya)
})

// 3. Verified providers ki list (customer ko Verified badge dikhane ke liye)
router.get('/verified', async (req, res) => {
  const list = await ProviderProfile.find({ status: 'verified' }).populate('user', 'name')
  res.json(list.map((p) => ({ userId: p.user._id, name: p.user.name, category: p.category, verified: true })))
})

// 4. Admin: sab applications (?status=pending)
router.get('/', authorize('admin'), async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {}
  const list = await ProviderProfile.find(filter).populate('user', 'name email').sort({ createdAt: -1 })
  res.json(list)
})

// 5. Admin: verify ya reject
router.patch('/:id/review', authorize('admin'), async (req, res) => {
  try {
    const { action, reason } = req.body // action: 'verify' | 'reject'
    if (!['verify', 'reject'].includes(action)) {
      return res.status(400).json({ message: "action must be 'verify' or 'reject'" })
    }
    if (action === 'reject' && !reason) {
      return res.status(400).json({ message: 'Reject karne ki reason do' })
    }
    const profile = await ProviderProfile.findByIdAndUpdate(
      req.params.id,
      {
        status: action === 'verify' ? 'verified' : 'rejected',
        rejectionReason: action === 'reject' ? reason : null,
        reviewedBy: req.user._id,
        reviewedAt: new Date(),
      },
      { new: true }
    )
    if (!profile) return res.status(404).json({ message: 'Application not found' })

    await notifyUser(profile.user, {
      type: 'provider_review',
      title: action === 'verify' ? 'You are verified' : 'Application rejected',
      message: action === 'verify' ? 'Your provider account is now verified.' : `Reason: ${reason}`,
    })
    res.json(profile)
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' })
  }
})

export default router
