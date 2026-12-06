import mongoose from 'mongoose'

export const STATUSES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled']

// Har status change ki history. Sirf add hoti hai, edit/delete ka koi route nahi.
const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: String,
    note: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
)

const bookingSchema = new mongoose.Schema(
  {
    trackingNo: { type: String, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    category: { type: String, required: true }, // e.g. Plumber, Electrician, Doctor
    serviceName: { type: String, required: true },
    area: { type: String, required: true },
    address: String,
    notes: String,
    price: { type: Number, required: true, min: 0 },
    status: { type: String, enum: STATUSES, default: 'Requested' },
    paymentStatus: { type: String, enum: ['Unpaid', 'Paid', 'Refunded'], default: 'Unpaid' },
    statusHistory: { type: [historySchema], default: [] },
  },
  { timestamps: true }
)

export default mongoose.model('Booking', bookingSchema)
