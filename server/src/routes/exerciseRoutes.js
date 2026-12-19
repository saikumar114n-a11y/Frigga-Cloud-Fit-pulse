import { Router } from 'express';
import {
  createExercise,
  getExercises,
  getExercise,
  updateExercise,
  deleteExercise,
  getExerciseCategories,
  seedExercises,
} from '../controllers/exerciseController.js';
import { authenticate } from '../middleware/auth.js';
import { validateExercise, validateObjectId, validatePagination } from '../utils/validators.js';
import { validate } from '../middleware/validation.js';

const router = Router();

router.use(authenticate);

router.post('/seed', seedExercises);
router.get('/categories', getExerciseCategories);
router.get('/', validatePagination, validate, getExercises);
router.get('/:id', validateObjectId(), validate, getExercise);
router.post('/', validateExercise, validate, createExercise);
router.patch('/:id', validateObjectId(), validateExercise, validate, updateExercise);
router.delete('/:id', validateObjectId(), validate, deleteExercise);

export default router;