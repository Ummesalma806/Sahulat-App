import dns from 'node:dns'
dns.setServers(['8.8.8.8', '1.1.1.1'])
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import User from './models/User.js'
import ProviderProfile from './models/ProviderProfile.js'
import Booking from './models/Booking.js'
import Payment from './models/Payment.js'
import Notification from './models/Notification.js'
import Counter from './models/Counter.js'
import { CATALOG, AREAS } from './utils/catalog.js'
dotenv.config()

// ---------- Fixed random: har baar same data banta hai (demo predictable rehta hai) ----------
let state = 20261206
const rand = () => {
  state |= 0
  state = (state + 0x6d2b79f5) | 0
  let t = Math.imul(state ^ (state >>> 15), 1 | state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const slug = (name) => name.toLowerCase().replace(/^dr\.\s*/, '').replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '.')

const MIN = 60000
const DAY = 24 * 60 * MIN
const now = Date.now()

// ---------- People ----------
const customerNames = [
  ['Customer Sara', 'customer@sahulat.com'], // demo login
  ['Ayesha Khan'], ['Hamza Malik'], ['Fatima Noor'], ['Ahmed Raza'], ['Mariam Javed'],
  ['Hassan Ali'], ['Sana Iqbal'], ['Omar Sheikh'], ['Laiba Hussain'], ['Danish Farooq'],
]
// [name, email?, category, profile status]
const providerDefs = [
  ['Provider Ali', 'provider@sahulat.com', 'Plumber', 'verified'], // demo login
  ['Usman Tariq', null, 'Plumber', 'verified'],
  ['Bilal Ahmed', null, 'Electrician', 'verified'],
  ['Shahid Rana', null, 'Electrician', 'verified'],
  ['Naveed Akhtar', null, 'Carpenter', 'verified'],
  ['Faisal Mirza', null, 'AC Technician', 'verified'],
  ['Adnan Baig', null, 'Painter', 'verified'],
  ['Kashif Mehmood', null, 'Cleaner / Maid', 'verified'],
  ['Salman Butt', null, 'Barber / Hair Stylist', 'verified'],
  ['Rabia Anwar', null, 'Beautician / Makeup Artist', 'verified'],
  ['Master Aslam', null, 'Tailor (Darzi)', 'verified'],
  ['Coach Waqar', null, 'Fitness Trainer', 'verified'],
  ['Dr. Hina Farooq', null, 'Doctor / Physician', 'verified'],
  ['Nurse Amna', null, 'Nurse', 'verified'],
  ['Tariq Pharmacist', null, 'Pharmacist', 'verified'],
  ['Junaid Lab', null, 'Lab Technician', 'verified'],
  ['Asif Rider', null, 'Delivery Rider', 'verified'],
  ['Khalid Driver', null, 'Driver / Chauffeur', 'verified'],
  ['Shahzad Movers', null, 'Packers & Movers', 'verified'],
  ['Zainab Siddiqui', null, 'Tutor', 'verified'],
  ['Rizwan Qureshi', null, 'Electrician', 'pending'],
  ['Maryam Tutor', null, 'Tutor', 'pending'],
  ['Imran Shah', null, 'Doctor / Physician', 'rejected'],
]
const DOC = 'https://res.cloudinary.com/demo/image/upload/sample.jpg' // synthetic demo document

const NOTES = ['', '', 'Please call before coming', 'Morning time better', 'Gate code 1234', 'Urgent please', 'Second floor', '']

const PLAN = { Requested: 12, Accepted: 8, 'On the way': 5, 'In Progress': 5, Completed: 36, Cancelled: 8 }
const PATH = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed']
const PAY_CHANCE = { Requested: 0, Accepted: 0.3, 'On the way': 0.5, 'In Progress': 0.7, Completed: 0.85, Cancelled: 0 }

await mongoose.connect(process.env.MONGO_URI)

// ---------- Purana data saaf (sirf development DB ke liye) ----------
await Promise.all([
  Booking.deleteMany({}), Payment.deleteMany({}), Notification.deleteMany({}),
  Counter.deleteMany({}), ProviderProfile.deleteMany({}), User.deleteMany({}),
])

const hash = await bcrypt.hash('123456', 10)
const START_WALLET = 30000

// Admin
await User.create({ name: 'Admin', email: 'admin@sahulat.com', password: hash, role: 'admin' })

// Customers
const customers = []
for (const [name, email] of customerNames) {
  customers.push(await User.create({
    name, email: email || `${slug(name)}@sahulat.com`, password: hash, role: 'customer', walletBalance: START_WALLET,
  }))
}

// Providers + applications
const providers = []
for (const [name, email, category, status] of providerDefs) {
  const user = await User.create({ name, email: email || `${slug(name)}@sahulat.com`, password: hash, role: 'provider' })
  await ProviderProfile.create({
    user: user._id, category, status,
    phone: `03${Math.floor(rand() * 90 + 10)}-${Math.floor(rand() * 9000000 + 1000000)}`,
    bio: `${category}: ${Math.floor(rand() * 8 + 2)} saal ka tajurba`,
    documents: [{ name: 'cnic.jpg', url: DOC, publicId: `seed-${slug(name)}-1` }, { name: 'certificate.jpg', url: DOC, publicId: `seed-${slug(name)}-2` }],
    rejectionReason: status === 'rejected' ? 'CNIC image clear nahi hai, dobara upload karein' : null,
    reviewedAt: status === 'pending' ? undefined : new Date(now - 3 * DAY),
  })
  providers.push({ user, category, status })
}
const verified = providers.filter((p) => p.status === 'verified')

// ---------- Bookings ----------
const statuses = Object.entries(PLAN).flatMap(([s, n]) => Array(n).fill(s))
for (let i = statuses.length - 1; i > 0; i--) { // shuffle
  const j = Math.floor(rand() * (i + 1));
  [statuses[i], statuses[j]] = [statuses[j], statuses[i]]
}
const drafts = statuses
  .map((status) => ({ status, createdAt: now - 8 * 60 * MIN - Math.floor(rand() * 14 * DAY) }))
  .sort((a, b) => a.createdAt - b.createdAt)

const wallet = Object.fromEntries(customers.map((c) => [String(c._id), START_WALLET]))
const notifications = []
const step = () => (20 + Math.floor(rand() * 100)) * MIN
let paidCount = 0

for (let i = 0; i < drafts.length; i++) {
  const { status, createdAt } = drafts[i]
  const trackingNo = `SH-2026-${String(i + 1).padStart(4, '0')}`
  // Demo customer (Sara) ko zyada bookings milti hain
  const ci = Math.floor(rand() * (customers.length + 4))
  const customer = customers[ci >= customers.length ? 0 : ci]
  const category = pick(Object.keys(CATALOG))
  const serviceName = pick(Object.keys(CATALOG[category]))
  const price = CATALOG[category][serviceName]

  // Provider: Requested par nahi; Cancelled par kabhi kabhi
  let provider = null
  if (status !== 'Requested' && !(status === 'Cancelled' && rand() < 0.5)) {
    provider = pick(verified.filter((p) => p.category === category)).user
  }

  // Status history (sirf aage badhti hai)
  const history = []
  let at = createdAt
  const add = (s, by, role, note) => history.push({ status: s, changedBy: by._id, role, note, at: new Date(Math.min(at, now)) })
  add('Requested', customer, 'customer', 'Booking created')
  if (status === 'Cancelled') {
    if (provider) { at += step(); add('Accepted', provider, 'provider') }
    at += step(); add('Cancelled', customer, 'customer', 'Cancelled by customer')
  } else {
    for (let k = 1; k <= PATH.indexOf(status); k++) { at += step(); add(PATH[k], provider, 'provider') }
  }

  // Payment: wallet se, ya cancel hui to refund
  let paymentStatus = 'Unpaid'
  if (status === 'Cancelled') {
    if (provider && rand() < 0.4) paymentStatus = 'Refunded'
  } else if (rand() < PAY_CHANCE[status]) {
    paymentStatus = 'Paid'
  }

  const booking = await Booking.create({
    trackingNo, customer: customer._id, provider: provider?._id ?? null,
    category, serviceName, area: pick(AREAS),
    address: `House ${1 + Math.floor(rand() * 200)}, Street ${1 + Math.floor(rand() * 30)}`,
    notes: pick(NOTES), price, status, paymentStatus, statusHistory: history,
    createdAt: new Date(createdAt), updatedAt: new Date(Math.min(at, now)),
  })

  if (paymentStatus !== 'Unpaid') {
    paidCount++
    await Payment.create({
      idempotencyKey: `seed-${trackingNo}`, booking: booking._id, customer: customer._id,
      amount: price, receiptNo: `RC-${trackingNo}`, createdAt: new Date(Math.min(at, now)),
    })
    if (paymentStatus === 'Paid') wallet[String(customer._id)] -= price // Refunded = paise wapas, balance same
    if (provider) {
      notifications.push({
        user: provider._id, type: 'payment', title: 'Payment received',
        message: `${trackingNo} paid (PKR ${price})`, booking: booking._id, read: rand() < 0.5,
        createdAt: new Date(Math.min(at, now)),
      })
    }
  }

  // Customer ko latest status ki notification
  notifications.push({
    user: customer._id, type: 'status_change', title: `Booking ${status}`,
    message: `${trackingNo} is now ${status}`, booking: booking._id,
    read: rand() < (customer.email === 'customer@sahulat.com' ? 0.3 : 0.6),
    createdAt: new Date(Math.min(at, now)),
  })

  // Open job: sab verified providers ko new-job alert
  if (status === 'Requested') {
    for (const p of verified.filter((v) => v.category === category)) {
      notifications.push({
        user: p.user._id, type: 'new_job', title: 'New job',
        message: `${trackingNo}: ${serviceName} in ${booking.area}`, booking: booking._id,
        read: false, createdAt: new Date(createdAt),
      })
    }
  }
}

// Provider review notifications
for (const p of providers) {
  if (p.status === 'verified') notifications.push({ user: p.user._id, type: 'provider_review', title: 'You are verified', message: 'Your provider account is now verified.', read: true, createdAt: new Date(now - 3 * DAY) })
  if (p.status === 'rejected') notifications.push({ user: p.user._id, type: 'provider_review', title: 'Application rejected', message: 'Reason: CNIC image clear nahi hai, dobara upload karein', read: false, createdAt: new Date(now - 3 * DAY) })
}

await Notification.insertMany(notifications)
await Counter.create({ _id: 'booking', seq: drafts.length }) // agli booking SH-2026-0075 se shuru
for (const c of customers) await User.updateOne({ _id: c._id }, { walletBalance: wallet[String(c._id)] })

console.log('\nSeeded OK (password sab ka: 123456)')
console.log('Admin    : admin@sahulat.com')
console.log('Customers:', customers.map((c) => c.email).join(', '))
console.log('Providers:', providers.map((p) => `${p.user.email} [${p.category}, ${p.status}]`).join('\n           '))
console.log(`Bookings : ${drafts.length}  | Payments: ${paidCount}  | Notifications: ${notifications.length}\n`)
await mongoose.disconnect()
