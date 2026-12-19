import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Exercise name is required'],
    trim: true,
    maxlength: [100, 'Exercise name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['strength', 'cardio', 'flexibility', 'balance', 'sports', 'other'],
      message: 'Invalid category',
    },
  },
  muscleGroups: [{
    type: String,
    enum: {
      values: [
        'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
        'abs', 'obliques', 'lower_back', 'glutes', 'quadriceps', 'hamstrings',
        'calves', 'traps', 'lats', 'full_body'
      ],
      message: 'Invalid muscle group',
    },
  }],
  equipment: {
    type: String,
    enum: {
      values: ['bodyweight', 'dumbbell', 'barbell', 'machine', 'cable', 'kettlebell', 'resistance_band', 'medicine_ball', 'pull_up_bar', 'other'],
      message: 'Invalid equipment type',
    },
    default: 'bodyweight',
  },
  difficulty: {
    type: String,
    enum: {
      values: ['beginner', 'intermediate', 'advanced'],
      message: 'Invalid difficulty level',
    },
    default: 'beginner',
  },
  instructions: [{
    type: String,
    trim: true,
  }],
  tips: [{
    type: String,
    trim: true,
  }],
  videoUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please provide a valid URL'],
  },
  imageUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please provide a valid URL'],
  },
  isCustom: {
    type: Boolean,
    default: false,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

exerciseSchema.index({ name: 'text', description: 'text' });
exerciseSchema.index({ category: 1, muscleGroups: 1 });
exerciseSchema.index({ isCustom: 1, createdBy: 1 });

exerciseSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

const Exercise = mongoose.model('Exercise', exerciseSchema);

export default Exercise;