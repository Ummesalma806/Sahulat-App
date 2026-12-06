import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })

const safeUser = (u) => ({
  id: u._id, name: u.name, email: u.email, role: u.role, walletBalance: u.walletBalance,
})

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'customer', inviteCode } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email, password required' })
    }
    if (!['customer', 'provider', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' })
    }
    if (role === 'admin' && inviteCode !== process.env.ADMIN_INVITE_CODE) {
      return res.status(403).json({ message: 'Invalid admin invite code' })
    }
    if (await User.findOne({ email: email.toLowerCase() })) {
      return res.status(409).json({ message: 'Email already registered' })
    }
    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: hashed, role })
    res.status(201).json({ token: signToken(user), user: safeUser(user) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email: (email || '').toLowerCase() })
    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }
    res.json({ token: signToken(user), user: safeUser(user) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.get('/me', protect, (req, res) => res.json({ user: safeUser(req.user) }))

export default router
