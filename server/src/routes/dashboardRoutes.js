import express from 'express';
import { getDashboardOverview, getHeatmap, getRecentSubmissions } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/overview', getDashboardOverview);
router.get('/heatmap', getHeatmap);
router.get('/recent-submissions', getRecentSubmissions);

export default router;
