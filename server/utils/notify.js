import Notification from '../models/Notification.js'
import { getIO } from './socket.js'

// 1) DB mein save, 2) agar user online hai to live bhej do
export const notifyUser = async (userId, { type, title, message, booking }) => {
  const n = await Notification.create({ user: userId, type, title, message, booking })
  const io = getIO()
  if (io) io.to(`user:${userId}`).emit('notification', n)
  return n
}

// Booking ka live update (status badalne par)
export const emitBookingUpdate = (userId, booking) => {
  const io = getIO()
  if (io && userId) io.to(`user:${userId}`).emit('booking:update', booking)
}
