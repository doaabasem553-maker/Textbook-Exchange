import User from '../models/User.js';

export async function updateWishlist(req, res) {
  const { bookId } = req.body;
  if (!bookId) return res.status(400).json({ message: 'Choose a book first.' });
  const user = await User.findById(req.user._id);
  const found = user.wishlist.some((id) => String(id) === String(bookId));
  if (found) user.wishlist = user.wishlist.filter((id) => String(id) !== String(bookId));
  else user.wishlist.push(bookId);
  await user.save();
  return res.json({ wishlist: user.wishlist, saved: !found });
}

export async function getWishlist(req, res) {
  const user = await User.findById(req.user._id).populate('wishlist');
  return res.json({ books: user.wishlist.filter((book) => book && book.status !== 'removed') });
}
