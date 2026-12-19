import { Router } from 'express';
import {
  register,
  login,
  logout,
  refreshToken,
  getMe,
  updateProfile,
  changePassword,
  deleteAccount,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import {
  validateRegister,
  validateLogin,
  validateUpdateProfile,
  validateChangePassword,
} from '../utils/validators.js';
import { validate } from '../middleware/validation.js';

const router = Router();

router.post('/register', validateRegister, validate, register);
router.post('/login', validateLogin, validate, login);
router.post('/logout', logout);
router.post('/refresh', refreshToken);
router.get('/me', authenticate, getMe);
router.patch('/profile', authenticate, validateUpdateProfile, validate, updateProfile);
router.patch('/password', authenticate, validateChangePassword, validate, changePassword);
router.delete('/account', authenticate, deleteAccount);

export default router;