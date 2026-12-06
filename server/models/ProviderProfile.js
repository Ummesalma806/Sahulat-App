import mongoose from 'mongoose'

const providerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    phone: String,
    category: { type: String, required: true }, // e.g. Plumber, Electrician
    bio: String,
    documents: [{ name: String, url: String, publicId: String }],
    status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
    rejectionReason: String,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
  },
  { timestamps: true }
)

export default mongoose.model('ProviderProfile', providerProfileSchema)
