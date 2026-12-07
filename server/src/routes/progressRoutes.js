import express from 'express';
import { getProgressHistory } from '../controllers/progressController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/history', getProgressHistory);

export default router;
