import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'

let io

export const initSocket = (httpServer) => {
  io = new Server(httpServer, { cors: { origin: '*' } })

  // JWT check: bina valid token ke socket connect nahi hoga
  io.use((socket, next) => {
    try {
      const token = (socket.handshake.auth?.token || '').replace(/"/g, '')
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      socket.userId = decoded.id
      socket.role = decoded.role
      next()
    } catch (err) {
      next(new Error('Unauthorized'))
    }
  })

  io.on('connection', (socket) => {
    // Har user apne private room mein join hota hai, to sirf usi ko event milta hai
    socket.join(`user:${socket.userId}`)
    console.log('Socket connected:', socket.userId, socket.role)
  })

  return io
}

export const getIO = () => io
