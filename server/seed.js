import dns from 'node:dns'
dns.setServers(['8.8.8.8', '1.1.1.1'])
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import User from './models/User.js'
dotenv.config()

const users = [
  { name: 'Admin', email: 'admin@sahulat.com', role: 'admin' },
  { name: 'Provider Ali', email: 'provider@sahulat.com', role: 'provider' },
  { name: 'Customer Sara', email: 'customer@sahulat.com', role: 'customer' },
]

await mongoose.connect(process.env.MONGO_URI)
for (const u of users) {
  await User.deleteOne({ email: u.email })
  await User.create({ ...u, password: await bcrypt.hash('123456', 10) })
  console.log('Seeded:', u.email, '/ 123456 /', u.role)
}
await mongoose.disconnect()
