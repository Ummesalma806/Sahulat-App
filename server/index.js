import dns from 'node:dns'
dns.setServers(['8.8.8.8', '1.1.1.1'])
import http from 'node:http'
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import bookingRoutes from './routes/bookings.js'
import notificationRoutes from './routes/notifications.js'
import paymentRoutes from './routes/payments.js'
import providerRoutes from './routes/providers.js'
import adminRoutes from './routes/admin.js'
import { initSocket } from './utils/socket.js'
dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => res.send('API running'))
app.use('/api/auth', authRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/providers', providerRoutes)
app.use('/api/admin', adminRoutes)

// Socket.IO ko express ke saath ek hi server par chalana hai
const server = http.createServer(app)
initSocket(server)

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected')
    server.listen(5000, () => console.log('Server on 5000'))
  })
  .catch((err) => console.error(err))
