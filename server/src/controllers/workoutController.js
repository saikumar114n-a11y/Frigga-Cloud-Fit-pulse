import Workout from '../models/Workout.js';
import Exercise from '../models/Exercise.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

export const createWorkout = asyncHandler(async (req, res, next) => {
  const workoutData = {
    ...req.body,
    user: req.user._id,
  };

  if (workoutData.exercises) {
    for (let i = 0; i < workoutData.exercises.length; i++) {
      const ex = workoutData.exercises[i];
      if (ex.exercise) {
        const exercise = await Exercise.findById(ex.exercise);
        if (exercise) {
          ex.name = exercise.name;
          ex.category = exercise.category;
          ex.muscleGroups = exercise.muscleGroups;
          ex.equipment = exercise.equipment;
        }
      }
      ex.order = i;
    }
  }

  const workout = await Workout.create(workoutData);

  logger.info(`Workout created: ${workout.name} by user ${req.user._id}`);

  res.status(201).json({
    success: true,
    workout,
  });
});

export const getWorkouts = asyncHandler(async (req, res, next) => {
  const {
    page = 1,
    limit = 20,
    status,
    type,
    startDate,
    endDate,
    isTemplate,
    search,
    sortBy = 'scheduledDate',
    sortOrder = 'desc',
  } = req.query;

  const query = { user: req.user._id };

  if (status) query.status = status;
  if (type) query.type = type;
  if (isTemplate !== undefined) query.isTemplate = isTemplate === 'true';

  if (startDate || endDate) {
    query.scheduledDate = {};
    if (startDate) query.scheduledDate.$gte = new Date(startDate);
    if (endDate) query.scheduledDate.$lte = new Date(endDate);
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const limitNum = parseInt(limit);

  const [workouts, total] = await Promise.all([
    Workout.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum),
    Workout.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    workouts,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limitNum),
      totalItems: total,
      itemsPerPage: limitNum,
    },
  });
});

export const getWorkout = asyncHandler(async (req, res, next) => {
  const workout = await Workout.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('exercises.exercise', 'name category muscleGroups equipment videoUrl imageUrl');

  if (!workout) {
    return next(new AppError('Workout not found', 404));
  }

  res.status(200).json({
    success: true,
    workout,
  });
});

export const updateWorkout = asyncHandler(async (req, res, next) => {
  const workout = await Workout.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!workout) {
    return next(new AppError('Workout not found', 404));
  }

  if (workout.status === 'completed') {
    return next(new AppError('Cannot modify completed workout', 400));
  }

  const allowedUpdates = [
    'name', 'description', 'type', 'exercises', 'status',
    'scheduledDate', 'tags', 'isTemplate', 'templateName',
  ];

  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  if (updates.exercises) {
    for (let i = 0; i < updates.exercises.length; i++) {
      const ex = updates.exercises[i];
      if (ex.exercise) {
        const exercise = await Exercise.findById(ex.exercise);
        if (exercise) {
          ex.name = exercise.name;
          ex.category = exercise.category;
          ex.muscleGroups = exercise.muscleGroups;
          ex.equipment = exercise.equipment;
        }
      }
      ex.order = i;
    }
  }

  const updatedWorkout = await Workout.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  ).populate('exercises.exercise', 'name category muscleGroups equipment videoUrl imageUrl');

  logger.info(`Workout updated: ${updatedWorkout.name} by user ${req.user._id}`);

  res.status(200).json({
    success: true,
    workout: updatedWorkout,
  });
});

export const deleteWorkout = asyncHandler(async (req, res, next) => {
  const workout = await Workout.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!workout) {
    return next(new AppError('Workout not found', 404));
  }

  await workout.deleteOne();

  logger.info(`Workout deleted: ${workout.name} by user ${req.user._id}`);

  res.status(204).json({
    success: true,
    message: 'Workout deleted successfully',
  });
});

export const startWorkout = asyncHandler(async (req, res, next) => {
  const workout = await Workout.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!workout) {
    return next(new AppError('Workout not found', 404));
  }

  if (workout.status === 'completed') {
    return next(new AppError('Workout already completed', 400));
  }

  workout.status = 'in_progress';
  workout.startedAt = new Date();
  await workout.save();

  res.status(200).json({
    success: true,
    workout,
  });
});

export const completeWorkout = asyncHandler(async (req, res, next) => {
  const workout = await Workout.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!workout) {
    return next(new AppError('Workout not found', 404));
  }

  if (workout.status !== 'in_progress') {
    return next(new AppError('Workout must be in progress to complete', 400));
  }

  const { rating, feedback, caloriesBurned, difficulty } = req.body;

  workout.status = 'completed';
  workout.completedAt = new Date();
  if (rating) workout.rating = rating;
  if (feedback) workout.feedback = feedback;
  if (caloriesBurned) workout.caloriesBurned = caloriesBurned;
  if (difficulty) workout.difficulty = difficulty;

  await workout.save();

  logger.info(`Workout completed: ${workout.name} by user ${req.user._id}`);

  res.status(200).json({
    success: true,
    workout,
  });
});

export const updateSet = asyncHandler(async (req, res, next) => {
  const workout = await Workout.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!workout) {
    return next(new AppError('Workout not found', 404));
  }

  const { exerciseIndex, setIndex, ...setData } = req.body;

  if (exerciseIndex === undefined || setIndex === undefined) {
    return next(new AppError('Exercise index and set index are required', 400));
  }

  if (!workout.exercises[exerciseIndex]) {
    return next(new AppError('Exercise not found in workout', 404));
  }

  if (!workout.exercises[exerciseIndex].sets[setIndex]) {
    return next(new AppError('Set not found', 404));
  }

  Object.assign(workout.exercises[exerciseIndex].sets[setIndex], setData);
  await workout.save();

  res.status(200).json({
    success: true,
    workout,
  });
});

export const getWorkoutStats = asyncHandler(async (req, res, next) => {
  const { startDate, endDate } = req.query;

  const matchStage = { user: req.user._id };

  if (startDate || endDate) {
    matchStage.scheduledDate = {};
    if (startDate) matchStage.scheduledDate.$gte = new Date(startDate);
    if (endDate) matchStage.scheduledDate.$lte = new Date(endDate);
  }

  const stats = await Workout.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalWorkouts: { $sum: 1 },
        completedWorkouts: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
        },
        totalDuration: { $sum: '$duration' },
        totalVolume: { $sum: '$totalVolume' },
        totalSets: { $sum: '$totalSets' },
        totalReps: { $sum: '$totalReps' },
        totalCalories: { $sum: '$caloriesBurned' },
        avgRPE: { $avg: '$averageRPE' },
        avgRating: { $avg: '$rating' },
      },
    },
  ]);

  const workoutsByType = await Workout.aggregate([
    { $match: matchStage },
    { $group: { _id: '$type', count: { $sum: 1 } } },
  ]);

  const workoutsByStatus = await Workout.aggregate([
    { $match: matchStage },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const volumeOverTime = await Workout.aggregate([
    { $match: { ...matchStage, status: 'completed' } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$scheduledDate' },
        },
        volume: { $sum: '$totalVolume' },
        duration: { $sum: '$duration' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const muscleGroupDistribution = await Workout.aggregate([
    { $match: { ...matchStage, status: 'completed' } },
    { $unwind: '$exercises' },
    { $unwind: '$exercises.muscleGroups' },
    {
      $group: {
        _id: '$exercises.muscleGroups',
        count: { $sum: 1 },
        volume: { $sum: '$totalVolume' },
      },
    },
    { $sort: { count: -1 } },
  ]);

  res.status(200).json({
    success: true,
    stats: stats[0] || {
      totalWorkouts: 0,
      completedWorkouts: 0,
      totalDuration: 0,
      totalVolume: 0,
      totalSets: 0,
      totalReps: 0,
      totalCalories: 0,
      avgRPE: 0,
      avgRating: 0,
    },
    workoutsByType,
    workoutsByStatus,
    volumeOverTime,
    muscleGroupDistribution,
  });
});

export const getWorkoutTemplates = asyncHandler(async (req, res, next) => {
  const templates = await Workout.find({
    user: req.user._id,
    isTemplate: true,
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    templates,
  });
});

export const createFromTemplate = asyncHandler(async (req, res, next) => {
  const template = await Workout.findOne({
    _id: req.params.id,
    user: req.user._id,
    isTemplate: true,
  });

  if (!template) {
    return next(new AppError('Template not found', 404));
  }

  const { scheduledDate, name } = req.body;

  const workout = await Workout.create({
    user: req.user._id,
    name: name || template.name,
    description: template.description,
    type: template.type,
    exercises: template.exercises.map((ex, i) => ({
      ...ex.toObject(),
      order: i,
      sets: ex.sets.map(set => ({
        ...set.toObject(),
        isCompleted: false,
      })),
    })),
    scheduledDate: scheduledDate || new Date(),
    status: 'planned',
    tags: template.tags,
  });

  logger.info(`Workout created from template: ${workout.name} by user ${req.user._id}`);

  res.status(201).json({
    success: true,
    workout,
  });
});