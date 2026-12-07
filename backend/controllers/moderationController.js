import Book from '../models/Book.js';

export async function moderationBooks(_req, res) {
  const books = await Book.find({ status: { $ne: 'removed' } }).populate('seller', 'name campus').sort({ createdAt: -1 }).limit(200);
  return res.json({ books });
}
