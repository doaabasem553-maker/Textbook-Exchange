import Book from '../models/Book.js';
import Order from '../models/Order.js';

export async function expirePendingOrders(now = new Date()) {
  const expired = await Order.find({ status: 'payment_pending', checkoutExpiresAt: { $lte: now } }).select('_id');
  if (!expired.length) return 0;
  const ids = expired.map((order) => order._id);
  const result = await Order.updateMany({ _id: { $in: ids }, status: 'payment_pending' }, { status: 'expired' });
  await Book.updateMany({ checkoutOrder: { $in: ids }, status: 'checkout_pending' }, { status: 'available', checkoutOrder: null });
  return result.modifiedCount;
}
