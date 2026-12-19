import React, { useState, useEffect, useRef } from 'react';
import { useExercises } from '../hooks/useExercises';

const WorkoutForm = ({ workout, onClose, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'mixed',
    scheduledDate: new Date().toISOString().slice(0, 16),
    tags: '',
    exercises: [],
  });
  const [showExerciseSearch, setShowExerciseSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const exerciseSearchRef = useRef(null);
  const { exercises, filters, fetchExercises, fetchCategories, loading: exercisesLoading } = useExercises();

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    if (workout) {
      setFormData({
        name: workout.name || '',
        description: workout.description || '',
        type: workout.type || 'mixed',
        scheduledDate: workout.scheduledDate ? new Date(workout.scheduledDate).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16),
        tags: workout.tags?.join(', ') || '',
        exercises: workout.exercises?.map((ex, index) => ({
          exerciseId: ex.exercise?._id || ex.exercise,
          name: ex.name,
          category: ex.category,
          muscleGroups: ex.muscleGroups,
          equipment: ex.equipment,
          sets: ex.sets?.map((set, setIndex) => ({
            setNumber: setIndex + 1,
            reps: set.reps || '',
            weight: set.weight || '',
            duration: set.duration || '',
            distance: set.distance || '',
            rpe: set.rpe || '',
            restTime: set.restTime || 0,
            isCompleted: false,
          })) || [{ setNumber: 1, reps: '', weight: '', duration: '', distance: '', rpe: '', restTime: 0, isCompleted: false }],
          order: index,
          notes: ex.notes || '',
          isSuperset: ex.isSuperset || false,
          supersetGroup: ex.supersetGroup || 0,
        })) || [],
      });
    }
  }, [workout]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exerciseSearchRef.current && !exerciseSearchRef.current.contains(event.target)) {
        setShowExerciseSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredExercises = exercises.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || ex.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleExerciseChange = (exerciseIndex, field, value) => {
    setFormData(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) =>
        i === exerciseIndex ? { ...ex, [field]: value } : ex
      ),
    }));
  };

  const handleSetChange = (exerciseIndex, setIndex, field, value) => {
    setFormData(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) =>
        i === exerciseIndex
          ? {
              ...ex,
              sets: ex.sets.map((set, j) =>
                j === setIndex ? { ...set, [field]: value } : set
              ),
            }
          : ex
      ),
    }));
  };

  const addExercise = () => {
    const newExercise = {
      exerciseId: '',
      name: '',
      category: 'strength',
      muscleGroups: [],
      equipment: 'bodyweight',
      sets: [{ setNumber: 1, reps: '', weight: '', duration: '', distance: '', rpe: '', restTime: 0, isCompleted: false }],
      order: formData.exercises.length,
      notes: '',
      isSuperset: false,
      supersetGroup: 0,
    };
    setFormData(prev => ({
      ...prev,
      exercises: [...prev.exercises, newExercise],
    }));
    setShowExerciseSearch(true);
  };

  const selectExercise = (exerciseIndex, exercise) => {
    handleExerciseChange(exerciseIndex, 'exerciseId', exercise._id);
    handleExerciseChange(exerciseIndex, 'name', exercise.name);
    handleExerciseChange(exerciseIndex, 'category', exercise.category);
    handleExerciseChange(exerciseIndex, 'muscleGroups', exercise.muscleGroups);
    handleExerciseChange(exerciseIndex, 'equipment', exercise.equipment);
    setShowExerciseSearch(false);
    setSearchQuery('');
  };

  const removeExercise = (exerciseIndex) => {
    setFormData(prev => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== exerciseIndex).map((ex, i) => ({ ...ex, order: i })),
    }));
  };

  const addSet = (exerciseIndex) => {
    setFormData(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) =>
        i === exerciseIndex
          ? {
              ...ex,
              sets: [
                ...ex.sets,
                { setNumber: ex.sets.length + 1, reps: '', weight: '', duration: '', distance: '', rpe: '', restTime: 0, isCompleted: false },
              ],
            }
          : ex
      ),
    }));
  };

  const removeSet = (exerciseIndex, setIndex) => {
    setFormData(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) =>
        i === exerciseIndex
          ? {
              ...ex,
              sets: ex.sets.filter((_, j) => j !== setIndex).map((set, j) => ({ ...set, setNumber: j + 1 })),
            }
          : ex
      ),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      exercises: formData.exercises.map((ex, index) => ({
        ...ex,
        exercise: ex.exerciseId,
        order: index,
        sets: ex.sets.map(set => ({
          setNumber: set.setNumber,
          reps: set.reps ? parseInt(set.reps) : undefined,
          weight: set.weight ? parseFloat(set.weight) : undefined,
          duration: set.duration ? parseInt(set.duration) : undefined,
          distance: set.distance ? parseFloat(set.distance) : undefined,
          rpe: set.rpe ? parseInt(set.rpe) : undefined,
          restTime: set.restTime ? parseInt(set.restTime) : 0,
          isCompleted: set.isCompleted,
        })).filter(set => set.reps || set.weight || set.duration || set.distance),
      })).filter(ex => ex.name),
    };
    onSubmit(submitData);
  };

  const workoutTypes = [
    { value: 'strength', label: 'Strength' },
    { value: 'cardio', label: 'Cardio' },
    { value: 'hiit', label: 'HIIT' },
    { value: 'flexibility', label: 'Flexibility' },
    { value: 'mixed', label: 'Mixed' },
    { value: 'custom', label: 'Custom' },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-4xl" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="text-xl font-semibold text-gray-900">
            {workout ? 'Edit Workout' : 'Create Workout'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="label">Workout Name *</label>
              <input
                type="text"
                className="input"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="e.g., Upper Body Strength"
                required
              />
            </div>
            <div>
              <label className="label">Type</label>
              <select
                className="input"
                value={formData.type}
                onChange={(e) => handleInputChange('type', e.target.value)}
              >
                {workoutTypes.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Scheduled Date & Time</label>
              <input
                type="datetime-local"
                className="input"
                value={formData.scheduledDate}
                onChange={(e) => handleInputChange('scheduledDate', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Tags (comma separated)</label>
              <input
                type="text"
                className="input"
                value={formData.tags}
                onChange={(e) => handleInputChange('tags', e.target.value)}
                placeholder="chest, push, upper-body"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="label">Description</label>
            <textarea
              className="input min-h-[80px] resize-y"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Optional description..."
              rows={3}
            />
          </div>

          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Exercises</h3>
            <button
              type="button"
              onClick={addExercise}
              className="btn-primary btn-sm"
              disabled={isLoading}
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Exercise
            </button>
          </div>

          {formData.exercises.length === 0 && (
            <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-200 rounded-xl">
              <p>No exercises added yet. Click "Add Exercise" to start building your workout.</p>
            </div>
          )}

          {formData.exercises.map((exercise, exIndex) => (
            <div key={exIndex} className="card mb-4 animate-fade-in">
              <div className="card-header flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-500">Exercise {exIndex + 1}</span>
                  <input
                    type="text"
                    className="input w-48"
                    value={exercise.name}
                    onChange={(e) => handleExerciseChange(exIndex, 'name', e.target.value)}
                    placeholder="Exercise name"
                    readOnly={!!exercise.exerciseId}
                  />
                  {exercise.exerciseId && (
                    <span className="badge badge-primary">{exercise.category}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeExercise(exIndex)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <div className="card-body p-4">
                {!exercise.exerciseId && (
                  <div className="relative mb-4" ref={exerciseSearchRef}>
                    <div className="relative">
                      <input
                        type="text"
                        className="input pr-10"
                        placeholder="Search exercises..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => setShowExerciseSearch(true)}
                        autoComplete="off"
                      />
                      <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>

                    {showExerciseSearch && (
                      <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-100 max-h-64 overflow-y-auto">
                        <div className="p-2 border-b border-gray-100">
                          <select
                            className="input text-sm"
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                          >
                            <option value="">All Categories</option>
                            {filters.categories?.map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>
                        {exercisesLoading ? (
                          <div className="p-4 text-center text-gray-500">Loading exercises...</div>
                        ) : filteredExercises.length === 0 ? (
                          <div className="p-4 text-center text-gray-500">No exercises found</div>
                        ) : (
                          filteredExercises.map(ex => (
                            <button
                              key={ex._id}
                              type="button"
                              onClick={() => selectExercise(exIndex, ex)}
                              className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 border-b border-gray-50 last:border-0"
                            >
                              <div>
                                <p className="font-medium text-gray-900">{ex.name}</p>
                                <p className="text-xs text-gray-500">{ex.category} • {ex.equipment}</p>
                              </div>
                              {ex.muscleGroups?.length > 0 && (
                                <span className="badge badge-primary text-xs">{ex.muscleGroups[0]}</span>
                              )}
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th className="w-12">Set</th>
                        <th>Reps</th>
                        <th>Weight (kg/lbs)</th>
                        <th>Duration (sec)</th>
                        <th>Distance (km/mi)</th>
                        <th>RPE (1-10)</th>
                        <th>Rest (sec)</th>
                        <th className="w-12"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {exercise.sets.map((set, setIndex) => (
                        <tr key={setIndex}>
                          <td className="font-medium text-gray-900">{set.setNumber}</td>
                          <td>
                            <input
                              type="number"
                              className="input w-16"
                              value={set.reps}
                              onChange={(e) => handleSetChange(exIndex, setIndex, 'reps', e.target.value)}
                              min="0"
                              placeholder="Reps"
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              step="0.5"
                              className="input w-20"
                              value={set.weight}
                              onChange={(e) => handleSetChange(exIndex, setIndex, 'weight', e.target.value)}
                              min="0"
                              placeholder="Weight"
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              className="input w-20"
                              value={set.duration}
                              onChange={(e) => handleSetChange(exIndex, setIndex, 'duration', e.target.value)}
                              min="0"
                              placeholder="Sec"
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              step="0.1"
                              className="input w-20"
                              value={set.distance}
                              onChange={(e) => handleSetChange(exIndex, setIndex, 'distance', e.target.value)}
                              min="0"
                              placeholder="Dist"
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              className="input w-16"
                              value={set.rpe}
                              onChange={(e) => handleSetChange(exIndex, setIndex, 'rpe', e.target.value)}
                              min="1"
                              max="10"
                              placeholder="RPE"
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              className="input w-16"
                              value={set.restTime}
                              onChange={(e) => handleSetChange(exIndex, setIndex, 'restTime', e.target.value)}
                              min="0"
                              placeholder="Rest"
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => removeSet(exIndex, setIndex)}
                              disabled={exercise.sets.length <= 1}
                              className="p-2 text-gray-400 hover:text-red-600 disabled:opacity-50"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center gap-3 mt-3">
                  <button
                    type="button"
                    onClick={() => addSet(exIndex)}
                    className="btn-outline btn-sm"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Set
                  </button>
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      checked={exercise.isSuperset}
                      onChange={(e) => handleExerciseChange(exIndex, 'isSuperset', e.target.checked)}
                    />
                    Superset
                  </label>
                  {exercise.isSuperset && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">Group:</span>
                      <input
                        type="number"
                        className="input w-16"
                        value={exercise.supersetGroup}
                        onChange={(e) => handleExerciseChange(exIndex, 'supersetGroup', parseInt(e.target.value) || 0)}
                        min="1"
                      />
                    </div>
                  )}
                </div>

                <div className="mt-3">
                  <label className="label">Notes</label>
                  <textarea
                    className="input min-h-[60px] resize-y"
                    value={exercise.notes}
                    onChange={(e) => handleExerciseChange(exIndex, 'notes', e.target.value)}
                    placeholder="Exercise-specific notes..."
                    rows={2}
                  />
                </div>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="btn-ghost" disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isLoading || !formData.name.trim()}>
              {isLoading ? 'Saving...' : (workout ? 'Update Workout' : 'Create Workout')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WorkoutForm;