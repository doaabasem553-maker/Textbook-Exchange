import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  author: { type: String, required: true, trim: true, maxlength: 120 },
  course: { type: String, trim: true, maxlength: 40, default: '' },
  category: { type: String, trim: true, default: 'Other' },
  description: { type: String, trim: true, maxlength: 1200, default: '' },
  cover: { type: String, trim: true, maxlength: 600000, default: '' },
  price: { type: Number, required: true, min: 1 },
  originalPrice: { type: Number, min: 1 },
  condition: { type: String, enum: ['Like new', 'Very good', 'Good', 'Fair', 'Well loved'], default: 'Good' },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['available', 'reserved', 'checkout_pending', 'sold', 'removed'], default: 'available', index: true },
  checkoutOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
}, { timestamps: true });

export default mongoose.model('Book', bookSchema);
