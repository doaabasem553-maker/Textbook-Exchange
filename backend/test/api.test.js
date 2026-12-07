import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import mongoose from 'mongoose';
import app from '../app.js';
import Book from '../models/Book.js';
import Reservation from '../models/Reservation.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { expirePendingReservations } from '../services/expireReservations.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'api-test-secret-with-at-least-32-characters';
const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/voltstack_test';
let server;
let baseUrl;
let nextEmail = 1;

async function api(path, { method = 'GET', token, body, origin = 'http://127.0.0.1:5173' } = {}) {
  const headers = { Origin: origin };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${baseUrl}${path}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
}

async function register(name = 'Student', role = 'student') {
  const email = `student-${nextEmail++}@example.test`;
  const response = await api('/auth/register', {
    method: 'POST',
    body: { name, email, password: 'password-long-enough', campus: 'Test Campus' },
  });
  assert.equal(response.status, 201);
  const result = await response.json();
  if (role === 'moderator') await User.updateOne({ _id: result.user.id }, { role: 'moderator' });
  return { ...result, email, role };
}

async function createBook(seller, overrides = {}) {
  const response = await api('/books', {
    method: 'POST',
    token: seller.token,
    body: { title: 'Calculus Essentials', author: 'A. Writer', course: 'MATH 101', category: 'Math', price: 200, condition: 'Good', ...overrides },
  });
  assert.equal(response.status, 201);
  return (await response.json()).book;
}

describe('VoltStack HTTP and MongoDB flow', () => {
  before(async () => {
    await mongoose.connect(mongoUri);
    await Promise.all([User.init(), Book.init(), Reservation.init(), Order.init()]);
    server = await new Promise((resolve) => {
      const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
    });
    baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  });

  beforeEach(async () => {
    await Promise.all([User.deleteMany({}), Book.deleteMany({}), Reservation.deleteMany({}), Order.deleteMany({})]);
  });

  after(async () => {
    if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await mongoose.disconnect();
  });

  test('health endpoint responds and CORS permits both local frontend hostnames', async () => {
    const health = await api('/health');
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('access-control-allow-origin'), 'http://127.0.0.1:5173');
    const localHost = await api('/health', { origin: 'http://localhost:5173' });
    assert.equal(localHost.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  });

  test('registration validates fields, prevents duplicate email, and supports login and identity lookup', async () => {
    const missing = await api('/auth/register', { method: 'POST', body: {} });
    assert.equal(missing.status, 400);
    const shortPassword = await api('/auth/register', { method: 'POST', body: { name: 'Short', email: 'short@example.test', password: 'short', campus: 'Campus' } });
    assert.equal(shortPassword.status, 400);

    const account = await register('Mina');
    const duplicate = await api('/auth/register', { method: 'POST', body: { name: 'Mina', email: account.email, password: 'password-long-enough', campus: 'Campus' } });
    assert.equal(duplicate.status, 409);
    const wrongPassword = await api('/auth/login', { method: 'POST', body: { email: account.email, password: 'wrong-password' } });
    assert.equal(wrongPassword.status, 401);
    const login = await api('/auth/login', { method: 'POST', body: { email: account.email, password: 'password-long-enough' } });
    assert.equal(login.status, 200);
    const identity = await api('/auth/me', { token: account.token });
    assert.equal(identity.status, 200);
    assert.equal((await identity.json()).user.email, account.email);
    assert.equal((await api('/auth/me')).status, 401);
    assert.equal((await api('/auth/me', { token: 'not-a-token' })).status, 401);
  });

  test('students create, search, inspect, update, and remove listings with ownership enforced', async () => {
    const seller = await register('Seller');
    const otherStudent = await register('Other');
    assert.equal((await api('/books', { method: 'POST', body: {} })).status, 401);
    assert.equal((await api('/books', { method: 'POST', token: seller.token, body: { title: '', price: 0 } })).status, 400);

    const book = await createBook(seller);
    await createBook(seller, { title: 'Biology Basics', author: 'B. Writer', category: 'Science', course: 'BIO 101' });
    const search = await api('/books?q=calculus&category=Math');
    assert.equal((await search.json()).books.length, 1);
    assert.equal((await (await api('/books?category=History')).json()).books.length, 0);
    assert.equal((await api(`/books/${book._id}`)).status, 200);
    assert.equal((await api('/books/mine', { token: seller.token })).status, 200);
    assert.equal((await api(`/books/${book._id}`, { method: 'PATCH', token: otherStudent.token, body: { price: 1 } })).status, 403);
    assert.equal((await api(`/books/${book._id}`, { method: 'PATCH', token: seller.token, body: { price: 175 } })).status, 200);
    assert.equal((await api('/books/not-an-object-id')).status, 400);
    assert.equal((await api(`/books/${book._id}`, { method: 'DELETE', token: seller.token })).status, 200);
    assert.equal((await api(`/books/${book._id}`)).status, 404);
  });

  test('reservation lifecycle enforces one active reservation, seller authorization, and sold-book restrictions', async () => {
    const seller = await register('Seller');
    const buyer = await register('Buyer');
    const secondBuyer = await register('Second buyer');
    const book = await createBook(seller);
    assert.equal((await api('/reservations', { method: 'POST', token: buyer.token, body: {} })).status, 400);
    assert.equal((await api('/reservations', { method: 'POST', token: seller.token, body: { bookId: book._id } })).status, 400);

    const first = await api('/reservations', { method: 'POST', token: buyer.token, body: { bookId: book._id } });
    assert.equal(first.status, 201);
    const reservation = (await first.json()).reservation;
    assert.ok(Math.abs(new Date(reservation.expiresAt).getTime() - (Date.now() + 48 * 60 * 60 * 1000)) < 2000);
    assert.equal((await api('/reservations', { method: 'POST', token: secondBuyer.token, body: { bookId: book._id } })).status, 409);
    assert.equal((await api(`/reservations/${reservation._id}/confirm`, { method: 'PATCH', token: buyer.token })).status, 403);
    assert.equal((await api(`/books/${book._id}`, { method: 'PATCH', token: seller.token, body: { price: 99 } })).status, 409);
    assert.equal((await api(`/reservations/${reservation._id}/complete`, { method: 'PATCH', token: seller.token })).status, 409);
    assert.equal((await api(`/reservations/${reservation._id}/confirm`, { method: 'PATCH', token: seller.token })).status, 200);
    assert.equal((await api(`/reservations/${reservation._id}/complete`, { method: 'PATCH', token: seller.token })).status, 200);
    assert.equal((await Book.findById(book._id)).status, 'sold');
    assert.equal((await api('/reservations', { method: 'POST', token: secondBuyer.token, body: { bookId: book._id } })).status, 409);
    assert.equal((await api('/reservations/mine', { token: buyer.token })).status, 200);
  });

  test('expired reservations release books, while the periodic expiry service is safe to rerun', async () => {
    const seller = await register('Seller');
    const buyer = await register('Buyer');
    const book = await createBook(seller);
    const response = await api('/reservations', { method: 'POST', token: buyer.token, body: { bookId: book._id } });
    const reservation = (await response.json()).reservation;
    await Reservation.updateOne({ _id: reservation._id }, { expiresAt: new Date(Date.now() - 1) });
    assert.equal(await expirePendingReservations(), 1);
    assert.equal((await Reservation.findById(reservation._id)).status, 'expired');
    assert.equal((await Book.findById(book._id)).status, 'available');
    assert.equal(await expirePendingReservations(), 0);

    const next = await api('/reservations', { method: 'POST', token: buyer.token, body: { bookId: book._id } });
    assert.equal(next.status, 201);
    const nextReservation = (await next.json()).reservation;
    await Reservation.updateOne({ _id: nextReservation._id }, { expiresAt: new Date(Date.now() - 1) });
    assert.equal((await api(`/reservations/${nextReservation._id}/confirm`, { method: 'PATCH', token: seller.token })).status, 410);
    assert.equal((await Book.findById(book._id)).status, 'available');
  });

  test('wishlist toggles persist and removed books are hidden from it', async () => {
    const seller = await register('Seller');
    const student = await register('Wishlist student');
    const book = await createBook(seller);
    assert.equal((await api('/users/me/wishlist', { method: 'POST', token: student.token, body: {} })).status, 400);
    const add = await api('/users/me/wishlist', { method: 'POST', token: student.token, body: { bookId: book._id } });
    assert.equal((await add.json()).saved, true);
    assert.equal((await (await api('/users/me/wishlist', { token: student.token })).json()).books.length, 1);
    const remove = await api('/users/me/wishlist', { method: 'POST', token: student.token, body: { bookId: book._id } });
    assert.equal((await remove.json()).saved, false);
    await User.updateOne({ _id: student.user.id }, { wishlist: [book._id] });
    await Book.updateOne({ _id: book._id }, { status: 'removed' });
    assert.equal((await (await api('/users/me/wishlist', { token: student.token })).json()).books.length, 0);
  });

  test('moderation is role-gated and removing a reserved listing cancels its reservation', async () => {
    const seller = await register('Seller');
    const buyer = await register('Buyer');
    const moderator = await register('Moderator', 'moderator');
    const book = await createBook(seller);
    assert.equal((await api('/moderation/books', { token: seller.token })).status, 403);
    const reservationResponse = await api('/reservations', { method: 'POST', token: buyer.token, body: { bookId: book._id } });
    const reservation = (await reservationResponse.json()).reservation;
    assert.equal((await api('/moderation/books', { token: moderator.token })).status, 200);
    assert.equal((await api(`/books/${book._id}`, { method: 'DELETE', token: moderator.token })).status, 200);
    assert.equal((await Reservation.findById(reservation._id)).status, 'cancelled');
    assert.equal((await api('/reservations', { method: 'POST', token: buyer.token, body: { bookId: book._id } })).status, 409);
    assert.equal((await api('/books/missing', { method: 'DELETE', token: moderator.token })).status, 400);
    assert.equal((await api('/moderation/books')).status, 401);
  });

  test('students may only remove their own listings and moderators can remove available books', async () => {
    const seller = await register('Seller');
    const stranger = await register('Stranger');
    const moderator = await register('Moderator', 'moderator');
    const book = await createBook(seller);
    assert.equal((await api(`/books/${book._id}`, { method: 'DELETE', token: stranger.token })).status, 403);
    assert.equal((await api(`/books/${book._id}`, { method: 'DELETE', token: moderator.token })).status, 200);
    assert.equal((await api('/books/mine', { token: seller.token })).status, 200);
  });

  test('missing, reserved and sold resources return the expected errors', async () => {
    const seller = await register('Seller');
    const buyer = await register('Buyer');
    assert.equal((await api('/reservations/not-real/confirm', { method: 'PATCH', token: seller.token })).status, 400);
    assert.equal((await api('/reservations/507f1f77bcf86cd799439011/confirm', { method: 'PATCH', token: seller.token })).status, 404);
    assert.equal((await api('/reservations/507f1f77bcf86cd799439011/complete', { method: 'PATCH', token: seller.token })).status, 404);
    assert.equal((await api('/reservations', { method: 'POST', token: buyer.token, body: { bookId: '507f1f77bcf86cd799439011' } })).status, 409);
    const book = await createBook(seller);
    await api('/reservations', { method: 'POST', token: buyer.token, body: { bookId: book._id } });
    assert.equal((await api(`/books/${book._id}`, { method: 'DELETE', token: seller.token })).status, 200);
  });
});
