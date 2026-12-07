import Book from '../models/Book.js';
import Reservation from '../models/Reservation.js';
import { canEditListing } from '../services/reservationRules.js';

export async function listBooks(req, res) {
  const filter = { status: { $in: ['available', 'reserved'] } };
  if (req.query.q) filter.$or = ['title', 'author', 'course', 'category'].map((field) => ({ [field]: { $regex: req.query.q, $options: 'i' } }));
  if (req.query.category) filter.category = req.query.category;
  const books = await Book.find(filter).populate('seller', 'name campus').sort({ createdAt: -1 }).limit(100);
  return res.json({ books });
}

export async function getBook(req, res) {
  const book = await Book.findById(req.params.id).populate('seller', 'name campus');
  if (!book || book.status === 'removed') return res.status(404).json({ message: 'This book is no longer available.' });
  return res.json({ book });
}

export async function createBook(req, res) {
  const { title, author, price } = req.body;
  if (!title || !author || !Number.isFinite(Number(price)) || Number(price) < 1) return res.status(400).json({ message: 'Add a title, author, and a valid price.' });
  const book = await Book.create({ ...req.body, price: Number(price), originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : undefined, seller: req.user._id });
  return res.status(201).json({ book });
}

export async function myBooks(req, res) {
  const books = await Book.find({ seller: req.user._id, status: { $ne: 'removed' } }).sort({ createdAt: -1 });
  return res.json({ books });
}

export async function updateBook(req, res) {
  const book = await Book.findById(req.params.id);
  if (!book || book.status === 'removed') return res.status(404).json({ message: 'This listing is unavailable.' });
  if (!canEditListing(req.user, book)) return res.status(403).json({ message: 'You can only edit your own listings.' });
  if (book.status === 'sold' || book.status === 'reserved') return res.status(409).json({ message: 'Reserved or sold listings cannot be edited.' });
  const editable = ['title', 'author', 'course', 'category', 'description', 'cover', 'price', 'originalPrice', 'condition'];
  editable.forEach((key) => { if (req.body[key] !== undefined) book[key] = req.body[key]; });
  await book.save();
  return res.json({ book });
}

export async function removeBook(req, res) {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Listing not found.' });
  if (book.status === 'checkout_pending') return res.status(409).json({ message: 'This listing has a payment in progress and cannot be removed right now.' });
  if (req.user.role !== 'moderator' && !canEditListing(req.user, book)) return res.status(403).json({ message: 'You can only remove your own listings.' });
  if (book.status === 'reserved') await Reservation.updateMany({ book: book._id, status: { $in: ['pending', 'confirmed'] } }, { status: 'cancelled' });
  book.status = 'removed';
  await book.save();
  return res.json({ message: 'Listing removed.' });
}
