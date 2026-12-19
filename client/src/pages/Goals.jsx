import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useGoals } from '../hooks/useGoals';
import GoalForm from '../components/GoalForm';

const Goals = () => {
  const [statusFilter, setStatusFilter] = useState('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  const {
    goals,
    analytics,
    loading,
    error,
    pagination,
    fetchGoals,
    fetchAnalytics,
    createGoal,
    updateGoal,
    deleteGoal,
    updateProgress,
    clearError,
  } = useGoals();

  useEffect(() => {
    fetchGoals({ status: statusFilter, limit: pagination.itemsPerPage });
    fetchAnalytics();
  }, [fetchGoals, fetchAnalytics, statusFilter, pagination.currentPage]);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handlePageChange = (page) => {
    fetchGoals({ page, status: statusFilter, limit: pagination.itemsPerPage });
  };

  const handleCreateGoal = async (data) => {
    const result = await createGoal(data);
    if (result.success) {
      setShowForm(false);
      setEditingGoal(null);
    }
  };

  const handleUpdateGoal = async (data) => {
    const result = await updateGoal(editingGoal._id, data);
    if (result.success) {
      setShowForm(false);
      setEditingGoal(null);
    }
  };

  const handleOpenCreate = () => {
    setEditingGoal(null);
    setShowForm(true);
  };

  const handleOpenEdit = (goal) => {
    setEditingGoal(goal);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      await deleteGoal(id);
    }
  };

  const handleProgressUpdate = async (goal, increment) => {
    await updateProgress(goal._id, { increment });
  };

  const filteredGoals = goals.filter(g =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Goals</h1>
            <p className="text-gray-500 mt-1">Set targets and track your progress</p>
          </div>
          <button onClick={handleOpenCreate} className="btn-primary">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Goal
          </button>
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

        {analytics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="stat-card">
              <p className="stat-label">Active Goals</p>
              <p className="stat-value">{analytics.activeGoals}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Completed</p>
              <p className="stat-value">{analytics.completedGoals}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Avg Progress</p>
              <p className="stat-value">{analytics.averageProgress}%</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Milestones</p>
              <p className="stat-value">{analytics.achievedMilestones}/{analytics.totalMilestones}</p>
            </div>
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
                  placeholder="Search goals..."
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
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="paused">Paused</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="">All</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Your Goals</h3>
            <span className="text-sm text-gray-500">{pagination.totalItems} total</span>
          </div>
          <div className="card-body p-0">
            {loading && filteredGoals.length === 0 ? (
              <div className="empty-state py-12">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            ) : filteredGoals.length === 0 ? (
              <div className="empty-state py-12">
                <svg className="empty-state-icon w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p className="empty-state-title">No Goals Found</p>
                <p className="empty-state-description">Create your first goal to start tracking progress</p>
                <button onClick={handleOpenCreate} className="btn-primary btn-sm">Create Goal</button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredGoals.map(goal => (
                  <Link key={goal._id} to={`/goals/${goal._id}`} className="block p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-medium text-gray-900 truncate">{goal.name}</h4>
                          <span className={`badge ${
                            goal.status === 'active' ? 'badge-primary' :
                            goal.status === 'completed' ? 'badge-success' :
                            goal.status === 'paused' ? 'badge-warning' :
                            'badge-danger'
                          }`}>
                            {goal.status}
                          </span>
                          {goal.isOverdue && (
                            <span className="badge badge-danger">Overdue</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mb-2">{goal.type.replace('_', ' ')} • Target: {goal.targetValue} {goal.unit}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-gray-500">{goal.daysRemaining} days left</span>
                          {goal.milestones?.length > 0 && (
                            <span className="text-gray-500">
                              {goal.milestones.filter(m => m.isAchieved).length}/{goal.milestones.length} milestones
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right ml-4 flex-shrink-0">
                        <p className="text-2xl font-bold text-primary-600">{goal.progress}%</p>
                        <div className="w-32 h-2 bg-gray-100 rounded-full mt-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              goal.progress >= 100 ? 'bg-green-500' :
                              goal.isOverdue ? 'bg-red-500' : 'bg-primary-500'
                            }`}
                            style={{ width: `${Math.min(goal.progress, 100)}%` }}
                          ></div>
                        </div>
                        {goal.status === 'active' && !goal.isOverdue && (
                          <div className="flex gap-1 mt-2">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleProgressUpdate(goal, 1);
                              }}
                              className="btn-outline btn-sm text-xs"
                            >
                              +1
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleProgressUpdate(goal, 5);
                              }}
                              className="btn-outline btn-sm text-xs"
                            >
                              +5
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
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
        <GoalForm
          goal={editingGoal}
          onClose={() => { setShowForm(false); setEditingGoal(null); }}
          onSubmit={editingGoal ? handleUpdateGoal : handleCreateGoal}
          isLoading={loading}
        />
      )}
    </div>
  );
};

export default Goals;