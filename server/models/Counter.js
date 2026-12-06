import mongoose from 'mongoose'

// Tracking number ke liye counter (har naye booking par +1)
const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 },
})

export default mongoose.model('Counter', counterSchema)
