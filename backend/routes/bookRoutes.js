import { Router } from 'express';
import { createBook, getBook, listBooks, myBooks, removeBook, updateBook } from '../controllers/bookController.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();
router.get('/', asyncHandler(listBooks));
router.get('/mine', requireAuth, asyncHandler(myBooks));
router.get('/:id', asyncHandler(getBook));
router.post('/', requireAuth, asyncHandler(createBook));
router.patch('/:id', requireAuth, asyncHandler(updateBook));
router.delete('/:id', requireAuth, asyncHandler(removeBook));
export default router;
