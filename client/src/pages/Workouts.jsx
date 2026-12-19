import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWorkouts } from '../hooks/useWorkouts';
import { useExercises } from '../hooks/useExercises';
import WorkoutForm from '../components/WorkoutForm';

const Workouts = () => {
  const [activeTab, setActiveTab] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState(null);

  const {
    workouts,
    stats,
    templates,
    loading,
    error,
    pagination,
    fetchWorkouts,
    fetchStats,
    fetchTemplates,
    deleteWorkout,
    startWorkout,
    createWorkout,
    updateWorkout,
    createFromTemplate,
    clearError,
  } = useWorkouts();

  const { fetchCategories, exercises } = useExercises();

  useEffect(() => {
    fetchWorkouts({ page: pagination.currentPage, limit: pagination.itemsPerPage, status: statusFilter, type: typeFilter });
    fetchStats();
    fetchTemplates();
    fetchCategories();
  }, [fetchWorkouts, fetchStats, fetchTemplates, fetchCategories, pagination.currentPage, statusFilter, typeFilter]);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handlePageChange = (page) => {
    fetchWorkouts({ page, limit: pagination.itemsPerPage, status: statusFilter, type: typeFilter });
  };

  const handleCreateWorkout = async (data) => {
    const result = await createWorkout(data);
    if (result.success) {
      setShowForm(false);
      setEditingWorkout(null);
    }
  };

  const handleUpdateWorkout = async (data) => {
    const result = await updateWorkout(editingWorkout._id, data);
    if (result.success) {
      setShowForm(false);
      setEditingWorkout(null);
    }
  };

  const handleOpenCreate = () => {
    setEditingWorkout(null);
    setShowForm(true);
  };

  const handleOpenEdit = (workout) => {
    setEditingWorkout(workout);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this workout?')) {
      await deleteWorkout(id);
    }
  };

  const handleStartWorkout = async (id) => {
    await startWorkout(id);
  };

  const handleCreateFromTemplate = async (template) => {
    const name = window.prompt('Enter a name for this workout:', template.name);
    if (name) {
      await createFromTemplate(template._id, { name, scheduledDate: new Date().toISOString().slice(0, 16) });
    }
  };

  const filteredWorkouts = workouts.filter(w =>
    w.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Workouts</h1>
            <p className="text-gray-500 mt-1">Track and manage your training sessions</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleOpenCreate} className="btn-primary">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Workout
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
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  className="input pl-10"
                  placeholder="Search workouts..."
                  value={searchQuery}
                  onChange={handleSearch}
                />
              </div>
              <div className="flex items-center gap-2">
                <select
                  className="input w-40"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="planned">Planned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="skipped">Skipped</option>
                </select>
                <select
                  className="input w-40"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="strength">Strength</option>
                  <option value="cardio">Cardio</option>
                  <option value="hiit">HIIT</option>
                  <option value="flexibility">Flexibility</option>
                  <option value="mixed">Mixed</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="stat-card">
              <p className="stat-label">Total Workouts</p>
              <p className="stat-value">{stats.totalWorkouts}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Completed</p>
              <p className="stat-value">{stats.completedWorkouts}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Total Volume</p>
              <p className="stat-value">{formatVolume(stats.totalVolume)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Total Time</p>
              <p className="stat-value">{formatDuration(stats.totalDuration)}</p>
            </div>
          </div>
        )}

        <div className="card mb-6">
          <div className="card-header flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Workout Templates</h3>
            {templates.length > 0 && (
              <span className="badge badge-primary">{templates.length} templates</span>
            )}
          </div>
          <div className="card-body p-0">
            {templates.length === 0 ? (
              <div className="empty-state py-8">
                <p className="empty-state-title">No Templates Yet</p>
                <p className="empty-state-description">Create a workout and mark it as a template to reuse it</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Exercises</th>
                      <th>Est. Duration</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {templates.map(template => (
                      <tr key={template._id}>
                        <td className="font-medium">{template.name}</td>
                        <td><span className="badge badge-primary">{template.type}</span></td>
                        <td>{template.exercises?.length || 0}</td>
                        <td>{template.duration || '—'} min</td>
                        <td>
                          <button
                            onClick={() => handleCreateFromTemplate(template)}
                            className="btn-outline btn-sm"
                          >
                            Use Template
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Your Workouts</h3>
            <span className="text-sm text-gray-500">{pagination.totalItems} total</span>
          </div>
          <div className="card-body p-0">
            {loading && filteredWorkouts.length === 0 ? (
              <div className="empty-state py-12">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            ) : filteredWorkouts.length === 0 ? (
              <div className="empty-state py-12">
                <svg className="empty-state-icon w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <p className="empty-state-title">No Workouts Found</p>
                <p className="empty-state-description">Create your first workout to get started</p>
                <button onClick={handleOpenCreate} className="btn-primary btn-sm">Create Workout</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Workout</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Duration</th>
                      <th>Volume</th>
                      <th>Sets</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWorkouts.map(workout => (
                      <tr key={workout._id}>
                        <td>
                          <Link to={`/workouts/${workout._id}`} className="font-medium text-gray-900 hover:text-primary-600">
                            {workout.name}
                          </Link>
                          {workout.isTemplate && (
                            <span className="badge badge-secondary ml-2">Template</span>
                          )}
                        </td>
                        <td><span className="badge badge-primary">{workout.type}</span></td>
                        <td>
                          <span className={`badge ${
                            workout.status === 'completed' ? 'badge-success' :
                            workout.status === 'in_progress' ? 'badge-warning' :
                            workout.status === 'planned' ? 'badge-primary' :
                            'badge-danger'
                          }`}>
                            {workout.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td>{formatDate(workout.scheduledDate || workout.completedAt || workout.createdAt)}</td>
                        <td>{workout.duration ? `${workout.duration} min` : '—'}</td>
                        <td>{formatVolume(workout.totalVolume)}</td>
                        <td>{workout.totalSets}</td>
                        <td>
                          <div className="dropdown">
                            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                              </svg>
                            </button>
                            <div className="dropdown-menu">
                              {workout.status === 'planned' && (
                                <button onClick={() => handleStartWorkout(workout._id)} className="dropdown-item">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  Start Workout
                                </button>
                              )}
                              <button onClick={() => handleOpenEdit(workout)} className="dropdown-item">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                Edit
                              </button>
                              <div className="dropdown-divider" />
                              <button onClick={() => handleDelete(workout._id)} className="dropdown-item text-red-600">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Delete
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
        <WorkoutForm
          workout={editingWorkout}
          onClose={() => { setShowForm(false); setEditingWorkout(null); }}
          onSubmit={editingWorkout ? handleUpdateWorkout : handleCreateWorkout}
          isLoading={loading}
        />
      )}
    </div>
  );
};

const formatVolume = (volume) => {
  if (volume >= 1000000) return `${(volume / 1000000).toFixed(1)}M`;
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)}K`;
  return volume.toLocaleString();
};

const formatDuration = (minutes) => {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  return `${minutes}m`;
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default Workouts;