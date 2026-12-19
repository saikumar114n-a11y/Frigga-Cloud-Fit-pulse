import { Router } from 'express';
import {
  createWorkout,
  getWorkouts,
  getWorkout,
  updateWorkout,
  deleteWorkout,
  startWorkout,
  completeWorkout,
  updateSet,
  getWorkoutStats,
  getWorkoutTemplates,
  createFromTemplate,
} from '../controllers/workoutController.js';
import { authenticate } from '../middleware/auth.js';
import { validateWorkout, validateObjectId, validatePagination } from '../utils/validators.js';
import { validate } from '../middleware/validation.js';

const router = Router();

router.use(authenticate);

router.get('/stats', getWorkoutStats);
router.get('/templates', getWorkoutTemplates);
router.get('/', validatePagination, validate, getWorkouts);
router.get('/:id', validateObjectId(), validate, getWorkout);
router.post('/', validateWorkout, validate, createWorkout);
router.patch('/:id', validateObjectId(), validateWorkout, validate, updateWorkout);
router.delete('/:id', validateObjectId(), validate, deleteWorkout);
router.post('/:id/start', validateObjectId(), validate, startWorkout);
router.post('/:id/complete', validateObjectId(), validate, completeWorkout);
router.patch('/:id/sets', validateObjectId(), validate, updateSet);
router.post('/:id/from-template', validateObjectId(), validate, createFromTemplate);

export default router;