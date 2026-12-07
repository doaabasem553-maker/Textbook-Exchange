import cors from 'cors';
import express from 'express';
import authRoutes from './routes/authRoutes.js';
import bookRoutes from './routes/bookRoutes.js';
import reservationRoutes from './routes/reservationRoutes.js';
import userRoutes from './routes/userRoutes.js';
import moderationRoutes from './routes/moderationRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

const app = express();
app.use(cors({ origin: (origin, callback) => {
  const allowed = new Set([process.env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'].filter(Boolean));
  return callback(null, !origin || allowed.has(origin));
} }));
app.use(express.json({ limit: '2mb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'voltstack-api' }));
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/moderation', moderationRoutes);
app.use('/api/orders', orderRoutes);
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
  if (error.name === 'CastError') return res.status(400).json({ message: 'That ID is not valid.' });
  return res.status(500).json({ message: 'Something went wrong on our end.' });
});

export default app;
