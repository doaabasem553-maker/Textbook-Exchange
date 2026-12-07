import mongoose from 'mongoose';
import app from './app.js';
import { expirePendingReservations } from './services/expireReservations.js';
import { expirePendingOrders } from './services/expireOrders.js';

let connectionPromise;

async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required for the deployed API.');
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI).catch((error) => {
      connectionPromise = undefined;
      throw error;
    });
  }
  await connectionPromise;
}

export default async function handler(req, res) {
  try {
    await connectToDatabase();
    await expirePendingReservations();
    await expirePendingOrders();
    await new Promise((resolve, reject) => {
      res.once('finish', resolve);
      res.once('close', resolve);
      Promise.resolve(app(req, res)).catch(reject);
    });
  } catch (error) {
    console.error('Vercel API request failed:', error.message);
    if (!res.headersSent) res.status(503).json({ message: 'The API is temporarily unavailable.' });
  }
}
