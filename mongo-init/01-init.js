// MongoDB initialization script
// This runs when the MongoDB container starts for the first time

db = db.getSiblingDB('fitpulse');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['username', 'email', 'password', 'firstName', 'lastName'],
      properties: {
        username: { bsonType: 'string', minLength: 3, maxLength: 30, pattern: '^[a-zA-Z0-9_]+$' },
        email: { bsonType: 'string', pattern: '^.+@.+\\..+$' },
        password: { bsonType: 'string', minLength: 8 },
        firstName: { bsonType: 'string', maxLength: 50 },
        lastName: { bsonType: 'string', maxLength: 50 },
      }
    }
  }
});

db.createCollection('exercises', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'category'],
      properties: {
        name: { bsonType: 'string', maxLength: 100 },
        category: { enum: ['strength', 'cardio', 'flexibility', 'balance', 'sports', 'other'] },
        difficulty: { enum: ['beginner', 'intermediate', 'advanced'] },
      }
    }
  }
});

db.createCollection('workouts', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['user', 'name'],
      properties: {
        user: { bsonType: 'objectId' },
        name: { bsonType: 'string', maxLength: 100 },
        status: { enum: ['planned', 'in_progress', 'completed', 'skipped'] },
        type: { enum: ['strength', 'cardio', 'hiit', 'flexibility', 'mixed', 'custom'] },
      }
    }
  }
});

db.createCollection('goals', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['user', 'name', 'type', 'targetValue', 'unit', 'targetDate'],
      properties: {
        user: { bsonType: 'objectId' },
        name: { bsonType: 'string', maxLength: 100 },
        type: { enum: ['weight_loss', 'weight_gain', 'muscle_gain', 'strength', 'endurance', 'flexibility', 'workout_frequency', 'volume', 'body_fat', 'custom'] },
        targetValue: { bsonType: 'double', minimum: 0 },
        unit: { enum: ['kg', 'lbs', 'cm', 'inches', 'reps', 'sets', 'minutes', 'hours', 'days', 'workouts', 'calories', 'body_fat_%', 'custom'] },
        status: { enum: ['active', 'completed', 'paused', 'cancelled'] },
      }
    }
  }
});

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });
db.users.createIndex({ isActive: 1 });

db.exercises.createIndex({ name: 'text', description: 'text' });
db.exercises.createIndex({ category: 1, muscleGroups: 1 });
db.exercises.createIndex({ isCustom: 1, createdBy: 1 });

db.workouts.createIndex({ user: 1, scheduledDate: -1 });
db.workouts.createIndex({ user: 1, status: 1 });
db.workouts.createIndex({ user: 1, isTemplate: 1 });
db.workouts.createIndex({ user: 1, createdAt: -1 });

db.goals.createIndex({ user: 1, status: 1 });
db.goals.createIndex({ user: 1, type: 1 });
db.goals.createIndex({ user: 1, targetDate: 1 });

print('FitPulse database initialized with collections and indexes');