import { Router } from 'express';
import {
  getDashboardStats,
  getProgressCharts,
  getPersonalRecords,
  getHeatmapData,
} from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/dashboard', getDashboardStats);
router.get('/progress', getProgressCharts);
router.get('/records', getPersonalRecords);
router.get('/heatmap', getHeatmapData);

export default router;