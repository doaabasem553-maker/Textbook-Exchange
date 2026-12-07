import { Router } from 'express';
import { moderationBooks } from '../controllers/moderationController.js';
import { removeBook } from '../controllers/bookController.js';
import { requireAuth, requireModerator } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();
router.use(requireAuth, requireModerator);
router.get('/books', asyncHandler(moderationBooks));
router.delete('/books/:id', asyncHandler(removeBook));
export default router;
