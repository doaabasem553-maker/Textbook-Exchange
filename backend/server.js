import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import { expirePendingReservations } from './services/expireReservations.js';
import { expirePendingOrders } from './services/expireOrders.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(projectRoot, '.env') });

const port = Number(process.env.PORT || 4000);
if (process.env.NODE_ENV !== 'test') {
  if (!process.env.JWT_SECRET) throw new Error('Set JWT_SECRET before starting the API.');
  mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/voltstack')
    .then(() => {
      setInterval(() => Promise.all([expirePendingReservations(), expirePendingOrders()]).catch((error) => console.error('Expiry check failed:', error.message)), 60_000);
      app.listen(port, () => console.log(`VoltStack API listening on port ${port}`));
    })
    .catch((error) => { console.error('Could not connect to MongoDB:', error.message); process.exit(1); });
}

export default app;
