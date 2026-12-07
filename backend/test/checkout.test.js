import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import mongoose from 'mongoose';
import app from '../app.js';
import Book from '../models/Book.js';
import Order from '../models/Order.js';
import User from '../models/User.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'checkout-test-secret-with-at-least-32-characters';
const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/voltstack_checkout_test';
const savedEnv = {};
let server;
let baseUrl;
let emailNumber = 0;

async function api(path, { method = 'GET', token, body } = {}) {
  return fetch(`${baseUrl}${path}`, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

async function register(name) {
  const response = await api('/auth/register', { method: 'POST', body: { name, email: `checkout-${++emailNumber}@example.test`, password: 'password-long-enough', campus: 'Test Campus' } });
  assert.equal(response.status, 201);
  return response.json();
}

async function createBook(seller, title = 'Discrete Mathematics') {
  const response = await api('/books', { method: 'POST', token: seller.token, body: { title, author: 'A. Writer', price: 245.5, condition: 'Very good', cover: 'https://example.test/book.png' } });
  assert.equal(response.status, 201);
  return (await response.json()).book;
}

async function startOrder(buyer, bookIds, delivery = {}) {
  return api('/orders/checkout', { method: 'POST', token: buyer.token, body: {
    bookIds, paymentMethod: 'card',
    delivery: { fullName: 'Buyer Student', email: 'buyer@example.test', phone: '+201000000000', address: '10 Main Street', city: 'Cairo', governorate: 'Cairo', postalCode: '11511', ...delivery },
  } });
}

describe('online checkout and receipt', () => {
  before(async () => {
    await mongoose.connect(mongoUri);
    await Promise.all([User.init(), Book.init(), Order.init()]);
    server = await new Promise((resolve) => { const instance = app.listen(0, '127.0.0.1', () => resolve(instance)); });
    baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  });

  beforeEach(async () => {
    await Promise.all([User.deleteMany({}), Book.deleteMany({}), Order.deleteMany({})]);
    for (const [key, value] of Object.entries({ CLIENT_URL: 'http://localhost:5173' })) {
      savedEnv[key] = process.env[key]; process.env[key] = value;
    }
  });

  after(async () => {
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  });

  test('server prices a card-choice order and returns a no-charge receipt immediately', async () => {
    const seller = await register('Seller');
    const buyer = await register('Buyer');
    const book = await createBook(seller);
    const response = await startOrder(buyer, [book._id]);
    assert.equal(response.status, 201);
    const checkout = await response.json();
    assert.equal(checkout.order.total, 305.5);
    assert.equal((await Order.findById(checkout.order.id)).payment.provider, 'card_unprocessed');
    assert.equal((await Book.findById(book._id)).status, 'sold');

    const deniedReceipt = await api(`/orders/${checkout.order.id}`, { token: seller.token });
    assert.equal(deniedReceipt.status, 404);
    const receiptResponse = await api(`/orders/${checkout.order.id}`, { token: buyer.token });
    assert.equal(receiptResponse.status, 200);
    const receipt = (await receiptResponse.json()).order;
    assert.equal(receipt.status, 'cash_due');
    assert.equal(receipt.items[0].title, book.title);
    assert.equal(receipt.payment.method, 'Card selected (not charged)');
    assert.deepEqual(receipt.payment.transactionIds, []);
  });

  test('rejects invalid checkout input and another checkout cannot take a locked book', async () => {
    const seller = await register('Seller');
    const buyer = await register('Buyer');
    const anotherBuyer = await register('Another buyer');
    const book = await createBook(seller);
    assert.equal((await api('/orders/checkout', { method: 'POST', token: buyer.token, body: { bookIds: [], delivery: {} } })).status, 400);
    assert.equal((await startOrder(buyer, [book._id], { email: 'bad-email' })).status, 400);
    assert.equal((await startOrder(seller, [book._id])).status, 400);
    const first = await startOrder(buyer, [book._id]);
    assert.equal(first.status, 201);
    assert.equal((await startOrder(anotherBuyer, [book._id])).status, 409);
  });

  test('card choice places an order in production without processing payment', async () => {
    const seller = await register('Seller');
    const buyer = await register('Buyer');
    const book = await createBook(seller);
    process.env.NODE_ENV = 'production';
    const response = await startOrder(buyer, [book._id]);
    assert.equal(response.status, 201);
    const checkout = await response.json();
    assert.equal((await Order.findById(checkout.order.id)).payment.provider, 'card_unprocessed');
    assert.equal(checkout.order.status, 'cash_due');
    assert.equal((await Book.findById(book._id)).status, 'sold');
    const receipt = await api(`/orders/${checkout.order.id}`, { token: buyer.token });
    assert.equal((await receipt.json()).order.payment.method, 'Card selected (not charged)');

    delete process.env.NODE_ENV;
  });

  test('seller can view a placed card-choice order and advance fulfillment statuses in order', async () => {
    const seller = await register('Seller');
    const buyer = await register('Buyer');
    const book = await createBook(seller);
    const response = await startOrder(buyer, [book._id]);
    const { order } = await response.json();
    const sales = await api('/orders/sales', { token: seller.token });
    const salesOrder = (await sales.json()).orders[0];
    const item = salesOrder.items[0];
    assert.equal((await api(`/orders/${salesOrder._id}/fulfillment`, { method: 'PATCH', token: seller.token, body: { itemId: item._id, fulfillmentStatus: 'shipped' } })).status, 409);
    assert.equal((await api(`/orders/${salesOrder._id}/fulfillment`, { method: 'PATCH', token: buyer.token, body: { itemId: item._id, fulfillmentStatus: 'processing' } })).status, 404);
    assert.equal((await api(`/orders/${salesOrder._id}/fulfillment`, { method: 'PATCH', token: seller.token, body: { itemId: item._id, fulfillmentStatus: 'processing' } })).status, 200);
    assert.equal((await api(`/orders/${salesOrder._id}/fulfillment`, { method: 'PATCH', token: seller.token, body: { itemId: item._id, fulfillmentStatus: 'shipped' } })).status, 200);
    assert.equal((await api(`/orders/${salesOrder._id}/fulfillment`, { method: 'PATCH', token: seller.token, body: { itemId: item._id, fulfillmentStatus: 'delivered' } })).status, 200);
    assert.equal((await Order.findById(order.id)).status, 'cash_due');
  });
});
