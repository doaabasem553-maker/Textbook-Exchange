import Book from '../models/Book.js';
import Reservation from '../models/Reservation.js';
import { canConfirmReservation, canStartReservation, newReservationData, reservationIsExpired } from '../services/reservationRules.js';

export async function createReservation(req, res) {
  const { bookId } = req.body;
  if (!bookId) return res.status(400).json({ message: 'Choose a book to reserve.' });
  const now = new Date();
  const book = await Book.findById(bookId);
  if (!book || ['sold', 'removed'].includes(book.status)) return res.status(409).json({ message: 'This book is sold or no longer available.' });
  if (String(book.seller) === String(req.user._id)) return res.status(400).json({ message: 'You cannot reserve your own listing.' });
  const activeReservations = await Reservation.find({ book: book._id, status: { $in: ['pending', 'confirmed'] } });
  let expiredPrevious = false;
  for (const previous of activeReservations) {
    if (reservationIsExpired(previous, now)) {
      previous.status = 'expired';
      await previous.save();
      expiredPrevious = true;
    }
  }
  if (expiredPrevious && !activeReservations.some((item) => ['pending', 'confirmed'].includes(item.status))) {
    book.status = 'available';
    await book.save();
  }
  if (!canStartReservation(book, activeReservations, now)) return res.status(409).json({ message: 'This book already has an active reservation or cannot be reserved.' });
  const reservation = new Reservation(newReservationData(book, req.user._id, now));
  try {
    await reservation.save();
    book.status = 'reserved';
    await book.save();
  } catch (error) {
    await Reservation.deleteOne({ _id: reservation._id }).catch(() => {});
    if (error.code === 11000) return res.status(409).json({ message: 'This book already has an active reservation.' });
    throw error;
  }
  return res.status(201).json({ reservation });
}

export async function myReservations(req, res) {
  const reservations = await Reservation.find({ $or: [{ buyer: req.user._id }, { seller: req.user._id }] }).populate('book').sort({ createdAt: -1 });
  const now = new Date();
  for (const reservation of reservations) {
    if (reservationIsExpired(reservation, now)) {
      reservation.status = 'expired';
      await reservation.save();
      await Book.updateOne({ _id: reservation.book?._id, status: 'reserved' }, { status: 'available' });
    }
  }
  return res.json({ reservations });
}

export async function cancelReservation(req, res) {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Reservation not found.' });
  const isParticipant = [reservation.buyer, reservation.seller].some((participant) => String(participant) === String(req.user._id));
  if (!isParticipant) return res.status(403).json({ message: 'You can only cancel a reservation you are part of.' });
  if (!['pending', 'confirmed'].includes(reservation.status)) return res.status(409).json({ message: 'This reservation is no longer active.' });
  reservation.status = 'cancelled';
  await reservation.save();
  await Book.updateOne({ _id: reservation.book, status: 'reserved' }, { status: 'available' });
  return res.json({ reservation });
}

export async function confirmReservation(req, res) {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Reservation not found.' });
  if (!canConfirmReservation(req.user, reservation)) return res.status(403).json({ message: 'Only the seller can confirm this handoff.' });
  if (reservation.status !== 'pending') return res.status(409).json({ message: 'This reservation is no longer pending.' });
  if (reservationIsExpired(reservation)) {
    reservation.status = 'expired';
    await reservation.save();
    await Book.updateOne({ _id: reservation.book, status: 'reserved' }, { status: 'available' });
    return res.status(410).json({ message: 'The 48-hour reservation window has expired.' });
  }
  reservation.status = 'confirmed';
  await reservation.save();
  return res.json({ reservation });
}

export async function completeReservation(req, res) {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Reservation not found.' });
  if (!canConfirmReservation(req.user, reservation)) return res.status(403).json({ message: 'Only the seller can complete this handoff.' });
  if (reservation.status !== 'confirmed') return res.status(409).json({ message: 'Confirm the handoff before marking it complete.' });
  reservation.status = 'completed';
  await reservation.save();
  await Book.updateOne({ _id: reservation.book, seller: req.user._id, status: 'reserved' }, { status: 'sold' });
  return res.json({ reservation });
}
