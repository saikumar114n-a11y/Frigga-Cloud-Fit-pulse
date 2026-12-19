import Goal from '../models/Goal.js';
import Workout from '../models/Workout.js';
import Exercise from '../models/Exercise.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

export const createGoal = asyncHandler(async (req, res, next) => {
  const goalData = {
    ...req.body,
    user: req.user._id,
  };

  if (goalData.milestones && goalData.milestones.length > 0) {
    goalData.milestones = goalData.milestones.map(m => ({
      ...m,
      isAchieved: false,
    }));
  }

  const goal = await Goal.create(goalData);

  logger.info(`Goal created: ${goal.name} by user ${req.user._id}`);

  res.status(201).json({
    success: true,
    goal,
  });
});

export const getGoals = asyncHandler(async (req, res, next) => {
  const {
    page = 1,
    limit = 20,
    status,
    type,
    sortBy = 'targetDate',
    sortOrder = 'asc',
  } = req.query;

  const query = { user: req.user._id };

  if (status) query.status = status;
  if (type) query.type = type;

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const limitNum = parseInt(limit);

  const [goals, total] = await Promise.all([
    Goal.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .populate('relatedExercises', 'name category')
      .populate('relatedWorkouts', 'name type'),
    Goal.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    goals,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limitNum),
      totalItems: total,
      itemsPerPage: limitNum,
    },
  });
});

export const getGoal = asyncHandler(async (req, res, next) => {
  const goal = await Goal.findOne({
    _id: req.params.id,
    user: req.user._id,
  })
    .populate('relatedExercises', 'name category muscleGroups equipment')
    .populate('relatedWorkouts', 'name type scheduledDate status');

  if (!goal) {
    return next(new AppError('Goal not found', 404));
  }

  res.status(200).json({
    success: true,
    goal,
  });
});

export const updateGoal = asyncHandler(async (req, res, next) => {
  const goal = await Goal.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!goal) {
    return next(new AppError('Goal not found', 404));
  }

  if (goal.status === 'completed' || goal.status === 'cancelled') {
    return next(new AppError(`Cannot modify ${goal.status} goal`, 400));
  }

  const allowedUpdates = [
    'name', 'description', 'targetValue', 'currentValue', 'unit',
    'targetDate', 'status', 'milestones', 'relatedExercises',
    'relatedWorkouts', 'reminderFrequency', 'isPublic',
  ];

  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  const updatedGoal = await Goal.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  );

  logger.info(`Goal updated: ${updatedGoal.name} by user ${req.user._id}`);

  res.status(200).json({
    success: true,
    goal: updatedGoal,
  });
});

export const deleteGoal = asyncHandler(async (req, res, next) => {
  const goal = await Goal.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!goal) {
    return next(new AppError('Goal not found', 404));
  }

  await goal.deleteOne();

  logger.info(`Goal deleted: ${goal.name} by user ${req.user._id}`);

  res.status(204).json({
    success: true,
    message: 'Goal deleted successfully',
  });
});

export const updateGoalProgress = asyncHandler(async (req, res, next) => {
  const { currentValue, increment } = req.body;

  const goal = await Goal.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!goal) {
    return next(new AppError('Goal not found', 404));
  }

  if (goal.status !== 'active') {
    return next(new AppError('Can only update progress for active goals', 400));
  }

  if (increment !== undefined) {
    goal.currentValue += increment;
  } else if (currentValue !== undefined) {
    goal.currentValue = currentValue;
  } else {
    return next(new AppError('Provide either currentValue or increment', 400));
  }

  await goal.save();

  res.status(200).json({
    success: true,
    goal,
  });
});

export const getGoalAnalytics = asyncHandler(async (req, res, next) => {
  const goals = await Goal.find({ user: req.user._id });

  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');
  const overdueGoals = activeGoals.filter(g => g.isOverdue);

  const goalsByType = goals.reduce((acc, goal) => {
    acc[goal.type] = (acc[goal.type] || 0) + 1;
    return acc;
  }, {});

  const goalsByStatus = goals.reduce((acc, goal) => {
    acc[goal.status] = (acc[goal.status] || 0) + 1;
    return acc;
  }, {});

  const avgProgress = activeGoals.length > 0
    ? activeGoals.reduce((sum, g) => sum + g.progress, 0) / activeGoals.length
    : 0;

  const totalMilestones = goals.reduce((sum, g) => sum + (g.milestones?.length || 0), 0);
  const achievedMilestones = goals.reduce((sum, g) =>
    sum + (g.milestones?.filter(m => m.isAchieved).length || 0), 0);

  res.status(200).json({
    success: true,
    analytics: {
      totalGoals: goals.length,
      activeGoals: activeGoals.length,
      completedGoals: completedGoals.length,
      overdueGoals: overdueGoals.length,
      averageProgress: Math.round(avgProgress * 10) / 10,
      totalMilestones,
      achievedMilestones,
      milestoneCompletionRate: totalMilestones > 0
        ? Math.round((achievedMilestones / totalMilestones) * 100)
        : 0,
      goalsByType,
      goalsByStatus,
      goals: activeGoals.map(g => ({
        id: g._id,
        name: g.name,
        type: g.type,
        progress: g.progress,
        targetValue: g.targetValue,
        currentValue: g.currentValue,
        unit: g.unit,
        daysRemaining: g.daysRemaining,
        isOverdue: g.isOverdue,
      })),
    },
  });
});