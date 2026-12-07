import express from 'express';
import { refreshSync, getSyncStatus } from '../controllers/syncController.js';
import { protect } from '../middleware/authMiddleware.js';
import { syncRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(protect);
router.post('/refresh', syncRateLimiter, refreshSync);
router.get('/status', getSyncStatus);

export default router;
