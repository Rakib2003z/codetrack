import express from 'express';
import { getRoadmap, regenerateRoadmap } from '../controllers/roadmapController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/', getRoadmap);
router.post('/regenerate', regenerateRoadmap);

export default router;
