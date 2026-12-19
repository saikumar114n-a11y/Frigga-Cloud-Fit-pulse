import React, { useState, useEffect } from 'react';
import { useExercises } from '../hooks/useExercises';

const Exercises = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [muscleGroupFilter, setMuscleGroupFilter] = useState('');
  const [equipmentFilter, setEquipmentFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [showCustomOnly, setShowCustomOnly] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingExercise, setEditingExercise] = useState(null);

  const {
    exercises,
    filters,
    loading,
    error,
    pagination,
    fetchExercises,
    fetchCategories,
    createExercise,
    updateExercise,
    deleteExercise,
    seedExercises,
    clearError,
  } = useExercises();

  useEffect(() => {
    fetchCategories();
    fetchExercises({
      page: pagination.currentPage,
      limit: pagination.itemsPerPage,
      category: categoryFilter,
      muscleGroup: muscleGroupFilter,
      equipment: equipmentFilter,
      difficulty: difficultyFilter,
      isCustom: showCustomOnly,
      search: searchQuery,
    });
  }, [fetchExercises, fetchCategories, pagination.currentPage, categoryFilter, muscleGroupFilter, equipmentFilter, difficultyFilter, showCustomOnly, searchQuery]);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handlePageChange = (page) => {
    fetchExercises({
      page,
      limit: pagination.itemsPerPage,
      category: categoryFilter,
      muscleGroup: muscleGroupFilter,
      equipment: equipmentFilter,
      difficulty: difficultyFilter,
      isCustom: showCustomOnly,
      search: searchQuery,
    });
  };

  const handleCreateExercise = async (data) => {
    const result = await createExercise(data);
    if (result.success) {
      setShowForm(false);
      setEditingExercise(null);
    }
  };

  const handleUpdateExercise = async (data) => {
    const result = await updateExercise(editingExercise._id, data);
    if (result.success) {
      setShowForm(false);
      setEditingExercise(null);
    }
  };

  const handleOpenCreate = () => {
    setEditingExercise(null);
    setShowForm(true);
  };

  const handleOpenEdit = (exercise) => {
    setEditingExercise(exercise);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this exercise?')) {
      await deleteExercise(id);
    }
  };

  const handleSeed = async () => {
    if (window.confirm('This will add default exercises. Continue?')) {
      await seedExercises();
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Exercises</h1>
            <p className="text-gray-500 mt-1">Browse and manage your exercise library</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleSeed} className="btn-outline btn-sm">
              Seed Default Exercises
            </button>
            <button onClick={handleOpenCreate} className="btn-primary">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Exercise
            </button>
          </div>
        </div>
      </header>

      <div className="page-content animate-fade-in">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between text-red-700">
            <span>{error}</span>
            <button onClick={clearError} className="text-red-500 hover:text-red-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <div className="card mb-6">
          <div className="card-body">
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <div className="relative flex-1">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  className="input pl-10"
                  placeholder="Search exercises..."
                  value={searchQuery}
                  onChange={handleSearch}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="input w-36"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {filters.categories?.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <select
                  className="input w-36"
                  value={muscleGroupFilter}
                  onChange={(e) => setMuscleGroupFilter(e.target.value)}
                >
                  <option value="">All Muscles</option>
                  {filters.muscleGroups?.map(mg => (
                    <option key={mg} value={mg}>{mg.replace('_', ' ')}</option>
                  ))}
                </select>
                <select
                  className="input w-36"
                  value={equipmentFilter}
                  onChange={(e) => setEquipmentFilter(e.target.value)}
                >
                  <option value="">All Equipment</option>
                  {filters.equipment?.map(eq => (
                    <option key={eq} value={eq}>{eq.replace('_', ' ')}</option>
                  ))}
                </select>
                <select
                  className="input w-36"
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value)}
                >
                  <option value="">All Levels</option>
                  {filters.difficulties?.map(diff => (
                    <option key={diff} value={diff}>{diff}</option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    checked={showCustomOnly}
                    onChange={(e) => setShowCustomOnly(e.target.checked)}
                  />
                  Custom Only
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Exercise Library</h3>
            <span className="text-sm text-gray-500">{pagination.totalItems} exercises</span>
          </div>
          <div className="card-body p-0">
            {loading && exercises.length === 0 ? (
              <div className="empty-state py-12">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            ) : exercises.length === 0 ? (
              <div className="empty-state py-12">
                <svg className="empty-state-icon w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <p className="empty-state-title">No Exercises Found</p>
                <p className="empty-state-description">Add your first exercise or seed default exercises</p>
                <div className="flex gap-3">
                  <button onClick={handleOpenCreate} className="btn-primary btn-sm">Add Exercise</button>
                  <button onClick={handleSeed} className="btn-outline btn-sm">Seed Defaults</button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
                {exercises.map(exercise => (
                  <div key={exercise._id} className="card hover:shadow-md transition-shadow">
                    <div className="card-body p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 truncate">{exercise.name}</h4>
                          <p className="text-sm text-gray-500 truncate">{exercise.description}</p>
                        </div>
                        {exercise.isCustom && (
                          <span className="badge badge-secondary ml-2">Custom</span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5 mb-3">
                        <span className="badge badge-primary text-xs">{exercise.category}</span>
                        <span className="badge badge-info text-xs">{exercise.difficulty}</span>
                        <span className="badge badge-secondary text-xs">{exercise.equipment.replace('_', ' ')}</span>
                      </div>

                      {exercise.muscleGroups?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {exercise.muscleGroups.slice(0, 4).map(mg => (
                            <span key={mg} className="badge badge-primary text-xs">{mg.replace('_', ' ')}</span>
                          ))}
                          {exercise.muscleGroups.length > 4 && (
                            <span className="badge badge-gray text-xs">+{exercise.muscleGroups.length - 4} more</span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        {exercise.createdBy && (
                          <span className="text-xs text-gray-500">By {exercise.createdBy.firstName} {exercise.createdBy.lastName}</span>
                        )}
                        <div className="dropdown">
                          <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                            </svg>
                          </button>
                          <div className="dropdown-menu">
                            <button onClick={() => handleOpenEdit(exercise)} className="dropdown-item">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                              Edit
                            </button>
                            {exercise.isCustom && (
                              <>
                                <div className="dropdown-divider" />
                                <button onClick={() => handleDelete(exercise._id)} className="dropdown-item text-red-600">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {pagination.totalPages > 1 && (
              <div className="card-footer flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="btn-ghost btn-sm"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="btn-ghost btn-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <ExerciseForm
          exercise={editingExercise}
          onClose={() => { setShowForm(false); setEditingExercise(null); }}
          onSubmit={editingExercise ? handleUpdateExercise : handleCreateExercise}
          isLoading={loading}
        />
      )}
    </div>
  );
};

const ExerciseForm = ({ exercise, onClose, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'strength',
    muscleGroups: [],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: [''],
    tips: [''],
    videoUrl: '',
    imageUrl: '',
  });

  useEffect(() => {
    if (exercise) {
      setFormData({
        name: exercise.name || '',
        description: exercise.description || '',
        category: exercise.category || 'strength',
        muscleGroups: exercise.muscleGroups || [],
        equipment: exercise.equipment || 'bodyweight',
        difficulty: exercise.difficulty || 'beginner',
        instructions: exercise.instructions?.length ? exercise.instructions : [''],
        tips: exercise.tips?.length ? exercise.tips : [''],
        videoUrl: exercise.videoUrl || '',
        imageUrl: exercise.imageUrl || '',
      });
    }
  }, [exercise]);

  const categories = ['strength', 'cardio', 'flexibility', 'balance', 'sports', 'other'];
  const muscleGroups = [
    'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
    'abs', 'obliques', 'lower_back', 'glutes', 'quadriceps', 'hamstrings',
    'calves', 'traps', 'lats', 'full_body'
  ];
  const equipmentTypes = ['bodyweight', 'dumbbell', 'barbell', 'machine', 'cable', 'kettlebell', 'resistance_band', 'medicine_ball', 'pull_up_bar', 'other'];
  const difficulties = ['beginner', 'intermediate', 'advanced'];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item),
    }));
  };

  const addArrayItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], ''],
    }));
  };

  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const handleMuscleGroupToggle = (muscleGroup) => {
    setFormData(prev => ({
      ...prev,
      muscleGroups: prev.muscleGroups.includes(muscleGroup)
        ? prev.muscleGroups.filter(mg => mg !== muscleGroup)
        : [...prev.muscleGroups, muscleGroup],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      instructions: formData.instructions.filter(i => i.trim()),
      tips: formData.tips.filter(t => t.trim()),
      muscleGroups: formData.muscleGroups,
    };
    onSubmit(submitData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="text-xl font-semibold text-gray-900">
            {exercise ? 'Edit Exercise' : 'Create Exercise'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="mb-4">
            <label className="label">Name *</label>
            <input
              type="text"
              className="input"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="e.g., Push-ups"
              required
            />
          </div>

          <div className="mb-4">
            <label className="label">Description</label>
            <textarea
              className="input min-h-[80px] resize-y"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Exercise description..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="label">Category *</label>
              <select
                className="input"
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                required
              >
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Difficulty *</label>
              <select
                className="input"
                value={formData.difficulty}
                onChange={(e) => handleInputChange('difficulty', e.target.value)}
                required
              >
                {difficulties.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="label">Equipment</label>
            <select
              className="input"
              value={formData.equipment}
              onChange={(e) => handleInputChange('equipment', e.target.value)}
            >
              {equipmentTypes.map(eq => (
                <option key={eq} value={eq}>{eq.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="label">Muscle Groups</label>
            <div className="flex flex-wrap gap-2">
              {muscleGroups.map(mg => (
                <button
                  key={mg}
                  type="button"
                  onClick={() => handleMuscleGroupToggle(mg)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    formData.muscleGroups.includes(mg)
                      ? 'bg-primary-100 border-primary-300 text-primary-800'
                      : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {mg.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="label">Instructions</label>
            <div className="space-y-2">
              {formData.instructions.map((instruction, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    className="input flex-1"
                    value={instruction}
                    onChange={(e) => handleArrayChange('instructions', index, e.target.value)}
                    placeholder={`Step ${index + 1}`}
                  />
                  {formData.instructions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem('instructions', index)}
                      className="p-2 text-gray-400 hover:text-red-600"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem('instructions')}
                className="btn-ghost btn-sm"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Step
              </button>
            </div>
          </div>

          <div className="mb-4">
            <label className="label">Tips</label>
            <div className="space-y-2">
              {formData.tips.map((tip, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    className="input flex-1"
                    value={tip}
                    onChange={(e) => handleArrayChange('tips', index, e.target.value)}
                    placeholder={`Tip ${index + 1}`}
                  />
                  {formData.tips.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem('tips', index)}
                      className="p-2 text-gray-400 hover:text-red-600"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem('tips')}
                className="btn-ghost btn-sm"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Tip
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="label">Video URL</label>
              <input
                type="url"
                className="input"
                value={formData.videoUrl}
                onChange={(e) => handleInputChange('videoUrl', e.target.value)}
                placeholder="https://youtube.com/..."
              />
            </div>
            <div>
              <label className="label">Image URL</label>
              <input
                type="url"
                className="input"
                value={formData.imageUrl}
                onChange={(e) => handleInputChange('imageUrl', e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="btn-ghost" disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isLoading || !formData.name.trim()}>
              {isLoading ? 'Saving...' : (exercise ? 'Update Exercise' : 'Create Exercise')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Exercises;