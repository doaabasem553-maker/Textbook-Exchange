import Book from '../models/Book.js';
import Reservation from '../models/Reservation.js';

export async function expirePendingReservations(now = new Date()) {
  const expired = await Reservation.find({ status: 'pending', expiresAt: { $lte: now } }).select('_id book');
  let count = 0;
  for (const item of expired) {
    const result = await Reservation.updateOne(
      { _id: item._id, status: 'pending', expiresAt: { $lte: now } },
      { status: 'expired' },
    );
    if (result.modifiedCount) {
      await Book.updateOne({ _id: item.book, status: 'reserved' }, { status: 'available' });
      count += 1;
    }
  }
  return count;
}
