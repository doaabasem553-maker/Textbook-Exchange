import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  author: { type: String, required: true },
  cover: { type: String, default: '' },
  condition: { type: String, default: 'Good' },
  price: { type: Number, required: true, min: 0.01 },
  fulfillmentStatus: { type: String, enum: ['unfulfilled', 'processing', 'shipped', 'delivered'], default: 'unfulfilled' },
});

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: { type: [orderItemSchema], required: true, validate: (items) => items.length > 0 },
  delivery: {
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    governorate: { type: String, required: true },
    postalCode: { type: String, default: 'NA' },
  },
  subtotal: { type: Number, required: true, min: 0.01 },
  shippingCost: { type: Number, min: 0, default: 0 },
  total: { type: Number, required: true, min: 0.01 },
  totalCents: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['payment_pending', 'cash_due', 'paid', 'payment_failed', 'expired'], default: 'payment_pending', index: true },
  checkoutExpiresAt: { type: Date, required: true, index: true },
  payment: {
    provider: { type: String, default: 'cash_on_delivery' },
    transactionIds: { type: [String], default: [] },
    method: String,
  },
  fulfillmentIssue: { type: Boolean, default: false },
}, { timestamps: true });

orderSchema.index({ buyer: 1, createdAt: -1 });

export default mongoose.model('Order', orderSchema);
