import { Router } from 'express';
import { cancelReservation, completeReservation, confirmReservation, createReservation, myReservations } from '../controllers/reservationController.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();
router.use(requireAuth);
router.get('/mine', asyncHandler(myReservations));
router.post('/', asyncHandler(createReservation));
router.patch('/:id/cancel', asyncHandler(cancelReservation));
router.patch('/:id/confirm', asyncHandler(confirmReservation));
router.patch('/:id/complete', asyncHandler(completeReservation));
export default router;
