import { body, param, query } from 'express-validator';

export const validateRegister = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  body('firstName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name is required and cannot exceed 50 characters'),
  body('lastName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name is required and cannot exceed 50 characters'),
];

export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

export const validateUpdateProfile = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name cannot exceed 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name cannot exceed 50 characters'),
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other', 'prefer_not_to_say'])
    .withMessage('Invalid gender'),
  body('height')
    .optional()
    .isFloat({ min: 50, max: 300 })
    .withMessage('Height must be between 50 and 300 cm'),
  body('weight')
    .optional()
    .isFloat({ min: 20, max: 500 })
    .withMessage('Weight must be between 20 and 500 kg'),
  body('fitnessLevel')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced', 'athlete'])
    .withMessage('Invalid fitness level'),
  body('preferences.units')
    .optional()
    .isIn(['metric', 'imperial'])
    .withMessage('Invalid unit system'),
  body('preferences.theme')
    .optional()
    .isIn(['light', 'dark', 'system'])
    .withMessage('Invalid theme'),
];

export const validateChangePassword = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
];

export const validateExercise = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Exercise name is required and cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('category')
    .isIn(['strength', 'cardio', 'flexibility', 'balance', 'sports', 'other'])
    .withMessage('Invalid category'),
  body('muscleGroups')
    .optional()
    .isArray()
    .withMessage('Muscle groups must be an array'),
  body('muscleGroups.*')
    .optional()
    .isIn([
      'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
      'abs', 'obliques', 'lower_back', 'glutes', 'quadriceps', 'hamstrings',
      'calves', 'traps', 'lats', 'full_body'
    ])
    .withMessage('Invalid muscle group'),
  body('equipment')
    .optional()
    .isIn(['bodyweight', 'dumbbell', 'barbell', 'machine', 'cable', 'kettlebell', 'resistance_band', 'medicine_ball', 'pull_up_bar', 'other'])
    .withMessage('Invalid equipment type'),
  body('difficulty')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Invalid difficulty level'),
];

export const validateWorkout = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Workout name is required and cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('type')
    .optional()
    .isIn(['strength', 'cardio', 'hiit', 'flexibility', 'mixed', 'custom'])
    .withMessage('Invalid workout type'),
  body('exercises')
    .optional()
    .isArray()
    .withMessage('Exercises must be an array'),
  body('exercises.*.exercise')
    .optional()
    .isMongoId()
    .withMessage('Invalid exercise ID'),
  body('exercises.*.sets')
    .optional()
    .isArray()
    .withMessage('Sets must be an array'),
  body('exercises.*.sets.*.reps')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Reps must be a non-negative integer'),
  body('exercises.*.sets.*.weight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Weight must be a non-negative number'),
  body('exercises.*.sets.*.duration')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Duration must be a non-negative integer'),
  body('exercises.*.sets.*.rpe')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('RPE must be between 1 and 10'),
  body('scheduledDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Tag cannot exceed 30 characters'),
];

export const validateGoal = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Goal name is required and cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('type')
    .isIn([
      'weight_loss', 'weight_gain', 'muscle_gain', 'strength', 'endurance',
      'flexibility', 'workout_frequency', 'volume', 'body_fat', 'custom'
    ])
    .withMessage('Invalid goal type'),
  body('targetValue')
    .isFloat({ min: 0 })
    .withMessage('Target value must be a non-negative number'),
  body('unit')
    .isIn(['kg', 'lbs', 'cm', 'inches', 'reps', 'sets', 'minutes', 'hours', 'days', 'workouts', 'calories', 'body_fat_%', 'custom'])
    .withMessage('Invalid unit'),
  body('targetDate')
    .isISO8601()
    .withMessage('Target date is required and must be a valid date'),
  body('milestones')
    .optional()
    .isArray()
    .withMessage('Milestones must be an array'),
  body('milestones.*.value')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Milestone value must be a non-negative number'),
];

export const validateObjectId = (paramName = 'id') => [
  param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} format`),
];

export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];