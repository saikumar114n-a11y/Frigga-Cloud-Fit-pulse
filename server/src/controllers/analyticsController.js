import Workout from '../models/Workout.js';
import Exercise from '../models/Exercise.js';
import Goal from '../models/Goal.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getDashboardStats = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const now = new Date();
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const [
    totalWorkouts,
    completedWorkouts,
    thisWeekWorkouts,
    thisMonthWorkouts,
    thisYearWorkouts,
    totalVolume,
    totalDuration,
    totalCalories,
    recentWorkouts,
    activeGoals,
    upcomingWorkouts,
  ] = await Promise.all([
    Workout.countDocuments({ user: userId }),
    Workout.countDocuments({ user: userId, status: 'completed' }),
    Workout.countDocuments({
      user: userId,
      status: 'completed',
      completedAt: { $gte: startOfWeek },
    }),
    Workout.countDocuments({
      user: userId,
      status: 'completed',
      completedAt: { $gte: startOfMonth },
    }),
    Workout.countDocuments({
      user: userId,
      status: 'completed',
      completedAt: { $gte: startOfYear },
    }),
    Workout.aggregate([
      { $match: { user: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalVolume' } } },
    ]),
    Workout.aggregate([
      { $match: { user: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$duration' } } },
    ]),
    Workout.aggregate([
      { $match: { user: userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$caloriesBurned' } } },
    ]),
    Workout.find({ user: userId, status: 'completed' })
      .sort({ completedAt: -1 })
      .limit(5)
      .select('name type duration totalVolume completedAt rating'),
    Goal.countDocuments({ user: userId, status: 'active' }),
    Workout.find({
      user: userId,
      status: 'planned',
      scheduledDate: { $gte: new Date() },
    })
      .sort({ scheduledDate: 1 })
      .limit(5)
      .select('name type scheduledDate'),
  ]);

  const streak = await calculateStreak(userId);

  res.status(200).json({
    success: true,
    stats: {
      totalWorkouts,
      completedWorkouts,
      thisWeekWorkouts,
      thisMonthWorkouts,
      thisYearWorkouts,
      totalVolume: totalVolume[0]?.total || 0,
      totalDuration: totalDuration[0]?.total || 0,
      totalCalories: totalCalories[0]?.total || 0,
      currentStreak: streak.current,
      longestStreak: streak.longest,
      activeGoals,
      recentWorkouts,
      upcomingWorkouts,
    },
  });
});

export const getProgressCharts = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const { period = 'month' } = req.query;

  let startDate;
  let groupBy;
  let dateFormat;

  switch (period) {
    case 'week':
      startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } };
      dateFormat = 'daily';
      break;
    case 'month':
      startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } };
      dateFormat = 'daily';
      break;
    case 'quarter':
      startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      groupBy = { $dateToString: { format: '%Y-%U', date: '$completedAt' } };
      dateFormat = 'weekly';
      break;
    case 'year':
      startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
      groupBy = { $dateToString: { format: '%Y-%m', date: '$completedAt' } };
      dateFormat = 'monthly';
      break;
    default:
      startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } };
      dateFormat = 'daily';
  }

  const [
    workoutsOverTime,
    volumeOverTime,
    durationOverTime,
    caloriesOverTime,
    rpeOverTime,
    workoutsByType,
    workoutsByDayOfWeek,
    muscleGroupDistribution,
  ] = await Promise.all([
    Workout.aggregate([
      { $match: { user: userId, status: 'completed', completedAt: { $gte: startDate } } },
      { $group: { _id: groupBy, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Workout.aggregate([
      { $match: { user: userId, status: 'completed', completedAt: { $gte: startDate } } },
      { $group: { _id: groupBy, volume: { $sum: '$totalVolume' } } },
      { $sort: { _id: 1 } },
    ]),
    Workout.aggregate([
      { $match: { user: userId, status: 'completed', completedAt: { $gte: startDate } } },
      { $group: { _id: groupBy, duration: { $sum: '$duration' } } },
      { $sort: { _id: 1 } },
    ]),
    Workout.aggregate([
      { $match: { user: userId, status: 'completed', completedAt: { $gte: startDate } } },
      { $group: { _id: groupBy, calories: { $sum: '$caloriesBurned' } } },
      { $sort: { _id: 1 } },
    ]),
    Workout.aggregate([
      { $match: { user: userId, status: 'completed', completedAt: { $gte: startDate }, averageRPE: { $exists: true } } },
      { $group: { _id: groupBy, avgRPE: { $avg: '$averageRPE' } } },
      { $sort: { _id: 1 } },
    ]),
    Workout.aggregate([
      { $match: { user: userId, status: 'completed', completedAt: { $gte: startDate } } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]),
    Workout.aggregate([
      { $match: { user: userId, status: 'completed', completedAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dayOfWeek: '$completedAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Workout.aggregate([
      { $match: { user: userId, status: 'completed', completedAt: { $gte: startDate } } },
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
    ]),
  ]);

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const workoutsByDayFormatted = dayLabels.map((day, index) => {
    const found = workoutsByDayOfWeek.find(w => w._id === index + 1);
    return { day, count: found ? found.count : 0 };
  });

  res.status(200).json({
    success: true,
    charts: {
      period,
      dateFormat,
      workoutsOverTime: workoutsOverTime.map(d => ({ date: d._id, count: d.count })),
      volumeOverTime: volumeOverTime.map(d => ({ date: d._id, volume: d.volume })),
      durationOverTime: durationOverTime.map(d => ({ date: d._id, duration: d.duration })),
      caloriesOverTime: caloriesOverTime.map(d => ({ date: d._id, calories: d.calories })),
      rpeOverTime: rpeOverTime.map(d => ({ date: d._id, avgRPE: Math.round(d.avgRPE * 10) / 10 })),
      workoutsByType: workoutsByType.map(d => ({ type: d._id, count: d.count })),
      workoutsByDayOfWeek: workoutsByDayFormatted,
      muscleGroupDistribution: muscleGroupDistribution.map(d => ({
        muscleGroup: d._id,
        count: d.count,
        volume: d.volume,
      })),
    },
  });
});

export const getPersonalRecords = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;

  const records = await Workout.aggregate([
    { $match: { user: userId, status: 'completed' } },
    { $unwind: '$exercises' },
    { $unwind: '$exercises.sets' },
    { $match: { 'exercises.sets.isCompleted': true, 'exercises.sets.weight': { $gt: 0 } } },
    {
      $group: {
        _id: '$exercises.name',
        maxWeight: { $max: '$exercises.sets.weight' },
        maxReps: { $max: '$exercises.sets.reps' },
        maxVolume: { $max: { $multiply: ['$exercises.sets.weight', '$exercises.sets.reps'] } },
        bestSet: { $first: '$$ROOT' },
      },
    },
    { $sort: { maxWeight: -1 } },
  ]);

  const exercisePRs = records.map(r => ({
    exercise: r._id,
    maxWeight: r.maxWeight,
    maxReps: r.maxReps,
    maxVolume: r.maxVolume,
  }));

  const bodyweightExercises = await Workout.aggregate([
    { $match: { user: userId, status: 'completed' } },
    { $unwind: '$exercises' },
    { $unwind: '$exercises.sets' },
    { $match: { 'exercises.sets.isCompleted': true } },
    {
      $lookup: {
        from: 'exercises',
        localField: 'exercises.exercise',
        foreignField: '_id',
        as: 'exerciseInfo',
      },
    },
    { $unwind: '$exerciseInfo' },
    { $match: { 'exerciseInfo.equipment': 'bodyweight' } },
    {
      $group: {
        _id: '$exercises.name',
        maxReps: { $max: '$exercises.sets.reps' },
        maxDuration: { $max: '$exercises.sets.duration' },
      },
    },
    { $sort: { maxReps: -1 } },
  ]);

  const cardioRecords = await Workout.aggregate([
    { $match: { user: userId, status: 'completed', type: { $in: ['cardio', 'hiit'] } } },
    {
      $group: {
        _id: '$name',
        maxDuration: { $max: '$duration' },
        maxCalories: { $max: '$caloriesBurned' },
        totalDistance: { $sum: '$exercises.sets.distance' },
      },
    },
    { $sort: { maxDuration: -1 } },
  ]);

  res.status(200).json({
    success: true,
    records: {
      strength: exercisePRs,
      bodyweight: bodyweightExercises,
      cardio: cardioRecords,
    },
  });
});

const calculateStreak = async (userId) => {
  const completedWorkouts = await Workout.find({
    user: userId,
    status: 'completed',
  })
    .select('completedAt')
    .sort({ completedAt: -1 })
    .lean();

  if (completedWorkouts.length === 0) {
    return { current: 0, longest: 0 };
  }

  const workoutDates = completedWorkouts
    .map(w => new Date(w.completedAt).toDateString())
    .filter((date, index, arr) => arr.indexOf(date) === index)
    .sort((a, b) => new Date(b) - new Date(a));

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let lastDate = null;

  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

  for (const dateStr of workoutDates) {
    const date = new Date(dateStr);

    if (lastDate === null) {
      if (dateStr === today || dateStr === yesterday) {
        currentStreak = 1;
        tempStreak = 1;
      }
    } else {
      const diffDays = Math.round((lastDate - date) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        tempStreak++;
        if (currentStreak > 0) currentStreak++;
      } else {
        if (currentStreak > 0) {
          longestStreak = Math.max(longestStreak, currentStreak);
          currentStreak = 0;
        }
        tempStreak = 1;
      }
    }
    lastDate = date;
  }

  longestStreak = Math.max(longestStreak, tempStreak);

  return { current: currentStreak, longest: longestStreak };
};

export const getHeatmapData = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const { year } = req.query;

  const targetYear = year ? parseInt(year) : new Date().getFullYear();
  const startDate = new Date(targetYear, 0, 1);
  const endDate = new Date(targetYear, 11, 31, 23, 59, 59);

  const workouts = await Workout.aggregate([
    {
      $match: {
        user: userId,
        status: 'completed',
        completedAt: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
        count: { $sum: 1 },
        totalDuration: { $sum: '$duration' },
        totalVolume: { $sum: '$totalVolume' },
      },
    },
  ]);

  const heatmap = {};
  workouts.forEach(w => {
    heatmap[w._id] = {
      count: w.count,
      totalDuration: w.totalDuration,
      totalVolume: w.totalVolume,
    };
  });

  res.status(200).json({
    success: true,
    year: targetYear,
    heatmap,
  });
});