import { Router } from 'express';
import { getWishlist, updateWishlist } from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();
router.post('/me/wishlist', requireAuth, asyncHandler(updateWishlist));
router.get('/me/wishlist', requireAuth, asyncHandler(getWishlist));
export default router;
