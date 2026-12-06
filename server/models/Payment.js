import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema(
  {
    // unique index: same key dobara aaye to DB khud duplicate rok deta hai
    idempotencyKey: { type: String, required: true, unique: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    receiptNo: { type: String, unique: true },
    status: { type: String, default: 'Paid' },
  },
  { timestamps: true }
)

export default mongoose.model('Payment', paymentSchema)
