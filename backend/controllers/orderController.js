import crypto from 'node:crypto';
import Book from '../models/Book.js';
import Order from '../models/Order.js';
import User from '../models/User.js';

const CHECKOUT_MINUTES = 30;

function parseDelivery(delivery) {
  const required = ['fullName', 'email', 'phone', 'address', 'city', 'governorate'];
  if (!delivery || required.some((field) => typeof delivery[field] !== 'string' || !delivery[field].trim())) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(delivery.email.trim())) return null;
  const clean = Object.fromEntries(required.map((field) => [field, delivery[field].trim()]));
  clean.postalCode = typeof delivery.postalCode === 'string' && delivery.postalCode.trim() ? delivery.postalCode.trim() : 'NA';
  return clean;
}

function makeOrderNumber() {
  return `VS-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

function shippingCost(governorate) {
  return /^(cairo|giza)$/i.test(governorate.trim()) ? 60 : 120;
}

function checkoutItem(book) {
  return {
    book: book._id,
    seller: book.seller,
    title: book.title,
    author: book.author,
    cover: book.cover || '',
    condition: book.condition || 'Good',
    price: book.price,
  };
}

function clientOrder(order) {
  return {
    id: order._id,
    orderNumber: order.orderNumber,
    total: order.total,
    status: order.status,
    checkoutExpiresAt: order.checkoutExpiresAt,
  };
}

export async function startCheckout(req, res) {
  const { bookIds, delivery: rawDelivery } = req.body;
  const paymentMethod = req.body.paymentMethod;
  if (!['card', 'cash_on_delivery'].includes(paymentMethod)) return res.status(400).json({ message: 'Choose card or cash on delivery.' });
  const delivery = parseDelivery(rawDelivery);
  if (!Array.isArray(bookIds) || bookIds.length < 1 || bookIds.length > 10 || bookIds.some((id) => typeof id !== 'string') || new Set(bookIds).size !== bookIds.length) {
    return res.status(400).json({ message: 'Choose between 1 and 10 different books to check out.' });
  }
  if (!delivery) return res.status(400).json({ message: 'Enter a valid name, email, phone, street address, city, and governorate.' });
  if (!bookIds.every((id) => /^[a-f\d]{24}$/i.test(id))) return res.status(400).json({ message: 'One or more book IDs are invalid.' });

  const buyer = await User.findById(req.user._id);
  if (!buyer) return res.status(401).json({ message: 'Sign in before checking out.' });
  const books = await Book.find({ _id: { $in: bookIds }, status: 'available' });
  if (books.length !== bookIds.length) return res.status(409).json({ message: 'One or more books are no longer available. Refresh your cart and try again.' });
  if (books.some((book) => String(book.seller) === String(buyer._id))) return res.status(400).json({ message: 'You cannot purchase your own listing.' });

  const byId = new Map(books.map((book) => [String(book._id), book]));
  const items = bookIds.map((id) => checkoutItem(byId.get(id)));
  const subtotalCents = items.reduce((sum, item) => sum + Math.round(item.price * 100), 0);
  const shippingCents = shippingCost(delivery.governorate) * 100;
  const totalCents = subtotalCents + shippingCents;
  const now = new Date();
  const order = await Order.create({
    orderNumber: makeOrderNumber(), buyer: buyer._id, items, delivery,
    subtotal: subtotalCents / 100, shippingCost: shippingCents / 100, total: totalCents / 100, totalCents,
    checkoutExpiresAt: new Date(now.getTime() + CHECKOUT_MINUTES * 60_000),
  });

  const lockedBookIds = [];
  for (const id of bookIds) {
    const locked = await Book.updateOne({ _id: id, status: 'available' }, { status: 'checkout_pending', checkoutOrder: order._id });
    if (locked.modifiedCount !== 1) {
      await Book.updateMany({ _id: { $in: lockedBookIds }, checkoutOrder: order._id }, { status: 'available', checkoutOrder: null });
      await Order.deleteOne({ _id: order._id });
      return res.status(409).json({ message: 'A book in your cart was just purchased. Refresh your cart and try again.' });
    }
    lockedBookIds.push(id);
  }

  order.status = 'cash_due';
  order.payment.provider = paymentMethod === 'cash_on_delivery' ? 'cash_on_delivery' : 'card_unprocessed';
  order.payment.method = paymentMethod === 'cash_on_delivery' ? 'Cash on delivery' : 'Card selected (not charged)';
  await order.save();
  await Book.updateMany({ _id: { $in: bookIds }, checkoutOrder: order._id }, { status: 'sold', checkoutOrder: null });
  return res.status(201).json({ order: clientOrder(order) });
}

export async function getMyOrders(req, res) {
  const orders = await Order.find({ buyer: req.user._id }).sort({ createdAt: -1 });
  return res.json({ orders });
}

export async function getMyOrder(req, res) {
  const order = await Order.findOne({ _id: req.params.id, buyer: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  return res.json({ order });
}

export async function getSalesOrders(req, res) {
  const orders = await Order.find({ status: { $in: ['paid', 'cash_due'] }, 'items.seller': req.user._id }).sort({ createdAt: -1 });
  return res.json({ orders });
}

export async function updateItemFulfillment(req, res) {
  const { itemId, fulfillmentStatus } = req.body;
  if (!['processing', 'shipped', 'delivered'].includes(fulfillmentStatus)) return res.status(400).json({ message: 'Choose a valid order status.' });
  const order = await Order.findOne({ _id: req.params.id, status: { $in: ['paid', 'cash_due'] }, items: { $elemMatch: { _id: itemId, seller: req.user._id } } });
  if (!order) return res.status(404).json({ message: 'Sales order item not found.' });
  const item = order.items.id(itemId);
  const transitions = { unfulfilled: ['processing'], processing: ['shipped'], shipped: ['delivered'], delivered: [] };
  if (!transitions[item.fulfillmentStatus].includes(fulfillmentStatus)) return res.status(409).json({ message: 'Move the order through processing, shipped, and delivered in order.' });
  item.fulfillmentStatus = fulfillmentStatus;
  if (order.status === 'cash_due' && order.payment.provider === 'cash_on_delivery' && fulfillmentStatus === 'delivered' && order.items.every((entry) => entry._id.equals(item._id) || entry.fulfillmentStatus === 'delivered')) {
    order.status = 'paid';
    order.payment.transactionIds.push(`COD-${order.orderNumber}`);
  }
  await order.save();
  return res.json({ order });
}

