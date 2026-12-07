export const RESERVATION_HOURS = 48;
export const ACTIVE_RESERVATION_STATUSES = new Set(['pending', 'confirmed']);

export function reservationExpiry(now = new Date()) {
  return new Date(now.getTime() + RESERVATION_HOURS * 60 * 60 * 1000);
}

export function canReserveBook(book, now = new Date()) {
  if (!book || ['sold', 'removed'].includes(book.status)) return false;
  if (book.status === 'reserved' && book.reservationExpiresAt && new Date(book.reservationExpiresAt) > now) return false;
  return book.status === 'available' || (book.status === 'reserved' && new Date(book.reservationExpiresAt) <= now);
}

export function canStartReservation(book, reservations = [], now = new Date()) {
  if (!book || ['sold', 'removed'].includes(book.status)) return false;
  const hasLiveReservation = reservations.some((reservation) => ACTIVE_RESERVATION_STATUSES.has(reservation.status)
    && !reservationIsExpired(reservation, now));
  if (hasLiveReservation) return false;
  if (book.status === 'available') return true;
  return book.status === 'reserved' && reservations.some((reservation) => reservationIsExpired(reservation, now));
}

export function newReservationData(book, buyer, now = new Date()) {
  return {
    book: book._id,
    buyer,
    seller: book.seller,
    status: 'pending',
    expiresAt: reservationExpiry(now),
  };
}

export function canEditListing(user, book) {
  return Boolean(user && book && user.role !== 'moderator' && String(book.seller) === String(user.id || user._id));
}

export function canConfirmReservation(user, reservation) {
  return Boolean(user && reservation && String(reservation.seller) === String(user.id || user._id));
}

export function reservationIsExpired(reservation, now = new Date()) {
  return reservation.status === 'pending' && new Date(reservation.expiresAt) <= now;
}
