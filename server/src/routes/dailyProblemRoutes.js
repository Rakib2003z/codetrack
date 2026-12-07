import express from 'express';
import { getTodayProblem, skipTodayProblem } from '../controllers/dailyProblemController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/today', getTodayProblem);
router.post('/skip', skipTodayProblem);

export default router;
