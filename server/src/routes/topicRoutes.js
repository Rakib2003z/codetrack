import express from 'express';
import { getTopicMastery } from '../controllers/topicController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/mastery', getTopicMastery);

export default router;
