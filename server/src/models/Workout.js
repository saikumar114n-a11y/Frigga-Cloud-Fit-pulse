import mongoose from 'mongoose';

const setSchema = new mongoose.Schema({
  setNumber: {
    type: Number,
    required: true,
    min: [1, 'Set number must be at least 1'],
  },
  reps: {
    type: Number,
    min: [0, 'Reps cannot be negative'],
  },
  weight: {
    type: Number,
    min: [0, 'Weight cannot be negative'],
  },
  duration: {
    type: Number,
    min: [0, 'Duration cannot be negative'],
  },
  distance: {
    type: Number,
    min: [0, 'Distance cannot be negative'],
  },
  rpe: {
    type: Number,
    min: [1, 'RPE must be at least 1'],
    max: [10, 'RPE cannot exceed 10'],
  },
  restTime: {
    type: Number,
    default: 0,
    min: [0, 'Rest time cannot be negative'],
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [200, 'Set notes cannot exceed 200 characters'],
  },
}, { _id: false });

const workoutExerciseSchema = new mongoose.Schema({
  exercise: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exercise',
    required: [true, 'Exercise reference is required'],
  },
  name: {
    type: String,
    required: [true, 'Exercise name is required'],
    trim: true,
  },
  category: {
    type: String,
    enum: {
      values: ['strength', 'cardio', 'flexibility', 'balance', 'sports', 'other'],
      message: 'Invalid category',
    },
  },
  muscleGroups: [String],
  equipment: String,
  sets: [setSchema],
  order: {
    type: Number,
    required: true,
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Exercise notes cannot exceed 500 characters'],
  },
  isSuperset: {
    type: Boolean,
    default: false,
  },
  supersetGroup: {
    type: Number,
    default: 0,
  },
}, { _id: false });

const workoutSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Workout name is required'],
    trim: true,
    maxlength: [100, 'Workout name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  type: {
    type: String,
    enum: {
      values: ['strength', 'cardio', 'hiit', 'flexibility', 'mixed', 'custom'],
      message: 'Invalid workout type',
    },
    default: 'mixed',
  },
  exercises: [workoutExerciseSchema],
  status: {
    type: String,
    enum: {
      values: ['planned', 'in_progress', 'completed', 'skipped'],
      message: 'Invalid workout status',
    },
    default: 'planned',
  },
  scheduledDate: {
    type: Date,
    index: true,
  },
  startedAt: Date,
  completedAt: Date,
  duration: {
    type: Number,
    min: [0, 'Duration cannot be negative'],
  },
  totalVolume: {
    type: Number,
    default: 0,
  },
  totalSets: {
    type: Number,
    default: 0,
  },
  totalReps: {
    type: Number,
    default: 0,
  },
  caloriesBurned: {
    type: Number,
    min: [0, 'Calories burned cannot be negative'],
  },
  averageRPE: {
    type: Number,
    min: [1, 'Average RPE must be at least 1'],
    max: [10, 'Average RPE cannot exceed 10'],
  },
  difficulty: {
    type: String,
    enum: {
      values: ['easy', 'moderate', 'hard', 'extreme'],
      message: 'Invalid difficulty',
    },
  },
  rating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
  },
  feedback: {
    type: String,
    trim: true,
    maxlength: [1000, 'Feedback cannot exceed 1000 characters'],
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters'],
  }],
  isTemplate: {
    type: Boolean,
    default: false,
    index: true,
  },
  templateName: {
    type: String,
    trim: true,
    maxlength: [100, 'Template name cannot exceed 100 characters'],
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

workoutSchema.index({ user: 1, scheduledDate: -1 });
workoutSchema.index({ user: 1, status: 1 });
workoutSchema.index({ user: 1, isTemplate: 1 });
workoutSchema.index({ user: 1, createdAt: -1 });

workoutSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

workoutSchema.pre('save', function(next) {
  if (this.exercises && this.exercises.length > 0) {
    let totalVolume = 0;
    let totalSets = 0;
    let totalReps = 0;
    let rpeSum = 0;
    let rpeCount = 0;

    this.exercises.forEach(exercise => {
      if (exercise.sets && exercise.sets.length > 0) {
        exercise.sets.forEach(set => {
          if (set.isCompleted) {
            totalSets++;
            if (set.reps) totalReps += set.reps;
            if (set.weight && set.reps) totalVolume += set.weight * set.reps;
            if (set.rpe) {
              rpeSum += set.rpe;
              rpeCount++;
            }
          }
        });
      }
    });

    this.totalVolume = totalVolume;
    this.totalSets = totalSets;
    this.totalReps = totalReps;
    this.averageRPE = rpeCount > 0 ? Math.round((rpeSum / rpeCount) * 10) / 10 : undefined;

    if (this.startedAt && this.completedAt) {
      this.duration = Math.round((this.completedAt - this.startedAt) / 1000 / 60);
    }
  }
  next();
});

const Workout = mongoose.model('Workout', workoutSchema);

export default Workout;