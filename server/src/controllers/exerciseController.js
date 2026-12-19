import Exercise from '../models/Exercise.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

export const createExercise = asyncHandler(async (req, res, next) => {
  const exerciseData = {
    ...req.body,
    isCustom: true,
    createdBy: req.user._id,
  };

  const exercise = await Exercise.create(exerciseData);

  logger.info(`Custom exercise created: ${exercise.name} by user ${req.user._id}`);

  res.status(201).json({
    success: true,
    exercise,
  });
});

export const getExercises = asyncHandler(async (req, res, next) => {
  const {
    page = 1,
    limit = 20,
    category,
    muscleGroup,
    equipment,
    difficulty,
    search,
    isCustom,
    sortBy = 'name',
    sortOrder = 'asc',
  } = req.query;

  const query = {};

  if (category) query.category = category;
  if (muscleGroup) query.muscleGroups = muscleGroup;
  if (equipment) query.equipment = equipment;
  if (difficulty) query.difficulty = difficulty;
  if (isCustom !== undefined) query.isCustom = isCustom === 'true';

  if (search) {
    query.$text = { $search: search };
  }

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const limitNum = parseInt(limit);

  const [exercises, total] = await Promise.all([
    Exercise.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'username firstName lastName'),
    Exercise.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    exercises,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limitNum),
      totalItems: total,
      itemsPerPage: limitNum,
    },
  });
});

export const getExercise = asyncHandler(async (req, res, next) => {
  const exercise = await Exercise.findById(req.params.id)
    .populate('createdBy', 'username firstName lastName');

  if (!exercise) {
    return next(new AppError('Exercise not found', 404));
  }

  res.status(200).json({
    success: true,
    exercise,
  });
});

export const updateExercise = asyncHandler(async (req, res, next) => {
  const exercise = await Exercise.findById(req.params.id);

  if (!exercise) {
    return next(new AppError('Exercise not found', 404));
  }

  if (exercise.isCustom && exercise.createdBy.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to update this exercise', 403));
  }

  if (!exercise.isCustom) {
    return next(new AppError('Cannot modify built-in exercises', 400));
  }

  const allowedUpdates = [
    'name', 'description', 'category', 'muscleGroups', 'equipment',
    'difficulty', 'instructions', 'tips', 'videoUrl', 'imageUrl',
  ];

  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  const updatedExercise = await Exercise.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  );

  logger.info(`Exercise updated: ${updatedExercise.name} by user ${req.user._id}`);

  res.status(200).json({
    success: true,
    exercise: updatedExercise,
  });
});

export const deleteExercise = asyncHandler(async (req, res, next) => {
  const exercise = await Exercise.findById(req.params.id);

  if (!exercise) {
    return next(new AppError('Exercise not found', 404));
  }

  if (exercise.isCustom && exercise.createdBy.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to delete this exercise', 403));
  }

  if (!exercise.isCustom) {
    return next(new AppError('Cannot delete built-in exercises', 400));
  }

  await exercise.deleteOne();

  logger.info(`Exercise deleted: ${exercise.name} by user ${req.user._id}`);

  res.status(204).json({
    success: true,
    message: 'Exercise deleted successfully',
  });
});

export const getExerciseCategories = asyncHandler(async (req, res, next) => {
  const categories = await Exercise.distinct('category');
  const muscleGroups = await Exercise.distinct('muscleGroups');
  const equipment = await Exercise.distinct('equipment');
  const difficulties = await Exercise.distinct('difficulty');

  res.status(200).json({
    success: true,
    filters: {
      categories,
      muscleGroups,
      equipment,
      difficulties,
    },
  });
});

export const seedExercises = asyncHandler(async (req, res, next) => {
  const defaultExercises = [
    {
      name: 'Push-ups',
      description: 'Classic bodyweight exercise for chest, shoulders, and triceps',
      category: 'strength',
      muscleGroups: ['chest', 'shoulders', 'triceps'],
      equipment: 'bodyweight',
      difficulty: 'beginner',
      instructions: [
        'Start in a plank position with hands slightly wider than shoulders',
        'Lower your body until chest nearly touches the floor',
        'Push back up to starting position',
        'Keep core engaged throughout the movement',
      ],
      tips: [
        'Keep elbows at 45-degree angle to torso',
        'Maintain straight line from head to heels',
        'Breathe in on the way down, out on the way up',
      ],
    },
    {
      name: 'Pull-ups',
      description: 'Upper body pulling exercise targeting back and biceps',
      category: 'strength',
      muscleGroups: ['back', 'biceps', 'forearms'],
      equipment: 'pull_up_bar',
      difficulty: 'intermediate',
      instructions: [
        'Hang from bar with hands slightly wider than shoulders, palms facing away',
        'Pull yourself up until chin clears the bar',
        'Lower with control to full hang position',
      ],
      tips: [
        'Engage lats before pulling',
        'Avoid swinging or kipping',
        'Use resistance band for assistance if needed',
      ],
    },
    {
      name: 'Squats',
      description: 'Fundamental lower body exercise for legs and glutes',
      category: 'strength',
      muscleGroups: ['quadriceps', 'glutes', 'hamstrings'],
      equipment: 'bodyweight',
      difficulty: 'beginner',
      instructions: [
        'Stand with feet shoulder-width apart',
        'Lower hips back and down as if sitting in a chair',
        'Keep chest up and knees tracking over toes',
        'Drive through heels to return to standing',
      ],
      tips: [
        'Keep weight in heels, not toes',
        'Aim for thighs parallel to ground',
        'Engage core throughout movement',
      ],
    },
    {
      name: 'Deadlifts',
      description: 'Compound exercise for posterior chain strength',
      category: 'strength',
      muscleGroups: ['lower_back', 'glutes', 'hamstrings', 'traps'],
      equipment: 'barbell',
      difficulty: 'advanced',
      instructions: [
        'Stand with feet hip-width apart, bar over mid-foot',
        'Hinge at hips, grip bar outside legs',
        'Keep back flat, chest up, drive through heels',
        'Stand tall, squeeze glutes at top',
        'Lower with control, hinging at hips',
      ],
      tips: [
        'Keep bar close to body throughout',
        'Don\'t round lower back',
        'Engage lats to keep bar path straight',
      ],
    },
    {
      name: 'Bench Press',
      description: 'Classic chest pressing movement',
      category: 'strength',
      muscleGroups: ['chest', 'shoulders', 'triceps'],
      equipment: 'barbell',
      difficulty: 'intermediate',
      instructions: [
        'Lie on bench, eyes under bar',
        'Grip bar slightly wider than shoulders',
        'Lower bar to mid-chest with control',
        'Press bar up explosively',
      ],
      tips: [
        'Retract shoulder blades',
        'Keep wrists straight',
        'Drive feet into floor for stability',
      ],
    },
    {
      name: 'Overhead Press',
      description: 'Vertical pressing for shoulder development',
      category: 'strength',
      muscleGroups: ['shoulders', 'triceps'],
      equipment: 'barbell',
      difficulty: 'intermediate',
      instructions: [
        'Stand with bar at shoulder level, grip slightly wider than shoulders',
        'Press bar overhead until arms fully extended',
        'Lower with control to starting position',
      ],
      tips: [
        'Squeeze glutes and brace core',
        'Don\'t arch lower back excessively',
        'Head moves back slightly as bar passes face',
      ],
    },
    {
      name: 'Running',
      description: 'Cardiovascular exercise for endurance',
      category: 'cardio',
      muscleGroups: ['full_body'],
      equipment: 'bodyweight',
      difficulty: 'beginner',
      instructions: [
        'Start with brisk walk to warm up',
        'Transition to comfortable running pace',
        'Maintain steady breathing rhythm',
        'Cool down with easy walk',
      ],
      tips: [
        'Land midfoot, not heel',
        'Keep shoulders relaxed',
        'Swing arms forward-back, not across body',
      ],
    },
    {
      name: 'Plank',
      description: 'Core stability exercise',
      category: 'strength',
      muscleGroups: ['abs', 'lower_back'],
      equipment: 'bodyweight',
      difficulty: 'beginner',
      instructions: [
        'Start in forearm plank position',
        'Keep body in straight line from head to heels',
        'Engage core, glutes, and quads',
        'Hold position while breathing normally',
      ],
      tips: [
        'Don\'t let hips sag or pike up',
        'Look slightly ahead of hands',
        'Squeeze glutes to protect lower back',
      ],
    },
    {
      name: 'Burpees',
      description: 'Full body high-intensity exercise',
      category: 'cardio',
      muscleGroups: ['full_body'],
      equipment: 'bodyweight',
      difficulty: 'advanced',
      instructions: [
        'Start standing, drop into squat position',
        'Place hands on floor, jump feet back to plank',
        'Perform push-up',
        'Jump feet forward to hands',
        'Explosively jump up with arms overhead',
      ],
      tips: [
        'Modify by stepping back instead of jumping',
        'Focus on form over speed',
        'Land softly to protect joints',
      ],
    },
    {
      name: 'Lunges',
      description: 'Unilateral leg exercise for balance and strength',
      category: 'strength',
      muscleGroups: ['quadriceps', 'glutes', 'hamstrings'],
      equipment: 'bodyweight',
      difficulty: 'beginner',
      instructions: [
        'Step forward with one leg',
        'Lower until both knees bent at 90 degrees',
        'Front knee stays over ankle',
        'Push back to starting position',
        'Alternate legs',
      ],
      tips: [
        'Keep torso upright',
        'Don\'t let front knee cave inward',
        'Control the descent',
      ],
    },
  ];

  const existingCount = await Exercise.countDocuments({ isCustom: false });
  if (existingCount > 0) {
    return res.status(200).json({
      success: true,
      message: 'Default exercises already seeded',
      count: existingCount,
    });
  }

  const exercises = await Exercise.insertMany(defaultExercises);

  logger.info(`Seeded ${exercises.length} default exercises`);

  res.status(201).json({
    success: true,
    message: `${exercises.length} default exercises seeded successfully`,
    count: exercises.length,
  });
});