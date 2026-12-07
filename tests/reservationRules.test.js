import test from 'node:test';
import assert from 'node:assert/strict';
import { canConfirmReservation, canEditListing, canReserveBook, canStartReservation, newReservationData, reservationExpiry, reservationIsExpired } from '../backend/services/reservationRules.js';

const now = new Date('2026-12-04T12:00:00.000Z');

test('reservation creation sets pending status and an exact 48-hour expiry', () => {
  const book = { _id: 'book-1', seller: 'seller-1', status: 'available' };
  const created = newReservationData(book, 'buyer-1', now);
  assert.equal(created.status, 'pending');
  assert.equal(created.buyer, 'buyer-1');
  assert.equal(created.seller, 'seller-1');
  assert.equal(created.book, 'book-1');
  assert.equal(created.expiresAt.getTime() - now.getTime(), 48 * 60 * 60 * 1000);
  assert.equal(canStartReservation(book, [], now), true);
});

test('an unexpired reservation blocks a second reservation', () => {
  const book = { status: 'reserved', reservationExpiresAt: reservationExpiry(now) };
  assert.equal(canReserveBook(book, now), false);
  assert.equal(canStartReservation(book, [{ status: 'pending', expiresAt: reservationExpiry(now) }], now), false);
});

test('an expired pending reservation becomes eligible for a new reservation', () => {
  const reservation = { status: 'pending', expiresAt: new Date(now.getTime() - 1) };
  const book = { status: 'reserved', reservationExpiresAt: reservation.expiresAt };
  assert.equal(reservationIsExpired(reservation, now), true);
  assert.equal(canReserveBook(book, now), true);
});

test('sold books cannot be reserved', () => {
  assert.equal(canReserveBook({ status: 'sold' }, now), false);
});

test('removed books cannot be reserved', () => {
  assert.equal(canReserveBook({ status: 'removed' }, now), false);
});

test('a student can edit their own listing but not another student’s', () => {
  const book = { seller: 'student-a' };
  assert.equal(canEditListing({ id: 'student-a', role: 'student' }, book), true);
  assert.equal(canEditListing({ id: 'student-b', role: 'student' }, book), false);
});

test('only the listing seller can confirm the reservation', () => {
  const reservation = { seller: 'student-a' };
  assert.equal(canConfirmReservation({ id: 'student-a' }, reservation), true);
  assert.equal(canConfirmReservation({ id: 'student-b' }, reservation), false);
});
