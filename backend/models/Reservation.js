import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'expired', 'cancelled', 'completed'], default: 'pending', index: true },
  expiresAt: { type: Date, required: true, index: true },
}, { timestamps: true });

reservationSchema.index({ book: 1 }, { unique: true, partialFilterExpression: { status: { $in: ['pending', 'confirmed'] } } });

export default mongoose.model('Reservation', reservationSchema);
