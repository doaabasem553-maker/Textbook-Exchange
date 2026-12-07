import { Router } from 'express';
import { getMyOrder, getMyOrders, getSalesOrders, startCheckout, updateItemFulfillment } from '../controllers/orderController.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();
router.use(requireAuth);
router.post('/checkout', asyncHandler(startCheckout));
router.get('/mine', asyncHandler(getMyOrders));
router.get('/sales', asyncHandler(getSalesOrders));
router.get('/:id', asyncHandler(getMyOrder));
router.patch('/:id/fulfillment', asyncHandler(updateItemFulfillment));
export default router;
