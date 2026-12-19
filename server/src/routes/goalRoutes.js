import { Router } from 'express';
import {
  createGoal,
  getGoals,
  getGoal,
  updateGoal,
  deleteGoal,
  updateGoalProgress,
  getGoalAnalytics,
} from '../controllers/goalController.js';
import { authenticate } from '../middleware/auth.js';
import { validateGoal, validateObjectId, validatePagination } from '../utils/validators.js';
import { validate } from '../middleware/validation.js';

const router = Router();

router.use(authenticate);

router.get('/analytics', getGoalAnalytics);
router.get('/', validatePagination, validate, getGoals);
router.get('/:id', validateObjectId(), validate, getGoal);
router.post('/', validateGoal, validate, createGoal);
router.patch('/:id', validateObjectId(), validateGoal, validate, updateGoal);
router.delete('/:id', validateObjectId(), validate, deleteGoal);
router.patch('/:id/progress', validateObjectId(), validate, updateGoalProgress);

export default router;