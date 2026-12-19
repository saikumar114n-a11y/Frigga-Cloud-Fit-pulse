import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Goal name is required'],
    trim: true,
    maxlength: [100, 'Goal name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  type: {
    type: String,
    required: [true, 'Goal type is required'],
    enum: {
      values: [
        'weight_loss', 'weight_gain', 'muscle_gain', 'strength', 'endurance',
        'flexibility', 'workout_frequency', 'volume', 'body_fat', 'custom'
      ],
      message: 'Invalid goal type',
    },
  },
  targetValue: {
    type: Number,
    required: [true, 'Target value is required'],
    min: [0, 'Target value cannot be negative'],
  },
  currentValue: {
    type: Number,
    default: 0,
    min: [0, 'Current value cannot be negative'],
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: {
      values: ['kg', 'lbs', 'cm', 'inches', 'reps', 'sets', 'minutes', 'hours', 'days', 'workouts', 'calories', 'body_fat_%', 'custom'],
      message: 'Invalid unit',
    },
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
    default: Date.now,
  },
  targetDate: {
    type: Date,
    required: [true, 'Target date is required'],
    validate: {
      validator: function(value) {
        return value > this.startDate;
      },
      message: 'Target date must be after start date',
    },
  },
  status: {
    type: String,
    enum: {
      values: ['active', 'completed', 'paused', 'cancelled'],
      message: 'Invalid status',
    },
    default: 'active',
    index: true,
  },
  progress: {
    type: Number,
    default: 0,
    min: [0, 'Progress cannot be negative'],
    max: [100, 'Progress cannot exceed 100'],
  },
  milestones: [{
    value: {
      type: Number,
      required: true,
    },
    label: {
      type: String,
      trim: true,
      maxlength: [50, 'Milestone label cannot exceed 50 characters'],
    },
    achievedAt: Date,
    isAchieved: {
      type: Boolean,
      default: false,
    },
  }],
  relatedExercises: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exercise',
  }],
  relatedWorkouts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workout',
  }],
  reminderFrequency: {
    type: String,
    enum: {
      values: ['daily', 'weekly', 'none'],
      message: 'Invalid reminder frequency',
    },
    default: 'weekly',
  },
  isPublic: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

goalSchema.index({ user: 1, status: 1 });
goalSchema.index({ user: 1, type: 1 });
goalSchema.index({ user: 1, targetDate: 1 });

goalSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

goalSchema.virtual('daysRemaining').get(function() {
  if (this.targetDate) {
    const diff = this.targetDate - new Date();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }
  return null;
});

goalSchema.virtual('isOverdue').get(function() {
  return this.status === 'active' && this.targetDate < new Date();
});

goalSchema.pre('save', function(next) {
  if (this.targetValue > 0) {
    this.progress = Math.min(100, Math.round((this.currentValue / this.targetValue) * 100));
  }

  if (this.milestones && this.milestones.length > 0) {
    this.milestones.forEach(milestone => {
      if (!milestone.isAchieved && this.currentValue >= milestone.value) {
        milestone.isAchieved = true;
        milestone.achievedAt = new Date();
      }
    });
  }

  if (this.progress >= 100 && this.status === 'active') {
    this.status = 'completed';
  }

  next();
});

const Goal = mongoose.model('Goal', goalSchema);

export default Goal;