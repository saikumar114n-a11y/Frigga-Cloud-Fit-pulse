import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAnalytics } from '../hooks/useAnalytics';
import { useWorkouts } from '../hooks/useWorkouts';
import { useGoals } from '../hooks/useGoals';
import DashboardStats from '../components/DashboardStats';
import {
  WorkoutFrequencyChart,
  VolumeChart,
  DurationChart,
  WeeklyActivityChart,
  WorkoutTypeChart,
  MuscleGroupChart,
} from '../components/ProgressChart';

const Dashboard = () => {
  const { user } = useAuth();
  const { dashboardStats, fetchDashboardStats, loading: statsLoading } = useAnalytics();
  const { recentWorkouts, upcomingWorkouts, fetchWorkouts, loading: workoutsLoading } = useWorkouts();
  const { goals: activeGoals, fetchGoals, loading: goalsLoading } = useGoals();

  useEffect(() => {
    fetchDashboardStats();
    fetchWorkouts({ limit: 5, sortBy: 'completedAt', sortOrder: 'desc', status: 'completed' });
    fetchWorkouts({ limit: 5, status: 'planned' }).then(res => {
      if (res.success) {
        // upcomingWorkouts is set by the hook
      }
    });
    fetchGoals({ status: 'active', limit: 4 });
  }, [fetchDashboardStats, fetchWorkouts, fetchGoals]);

  if (statsLoading) {
    return (
      <div className="page-container">
        <div className="page-content animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[1,2,3,4].map(i => (
              <div key={i} className="stat-card animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.firstName}!</h1>
            <p className="text-gray-500 mt-1">Here's your fitness overview</p>
          </div>
          <Link to="/workouts" className="btn-primary">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Workout
          </Link>
        </div>
      </header>

      <div className="page-content animate-fade-in">
        <DashboardStats stats={dashboardStats} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <WorkoutFrequencyChart data={dashboardStats?.charts?.workoutsByDayOfWeek || []} />
          <VolumeChart data={dashboardStats?.charts?.volumeOverTime || []} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <DurationChart data={dashboardStats?.charts?.durationOverTime || []} />
          <WorkoutTypeChart data={dashboardStats?.charts?.workoutsByType || []} />
          <MuscleGroupChart data={dashboardStats?.charts?.muscleGroupDistribution || []} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <WeeklyActivityChart data={dashboardStats?.charts?.workoutsByDayOfWeek || []} />
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Active Goals</h3>
              <Link to="/goals" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                View All
              </Link>
            </div>
            <div className="card-body p-0">
              {activeGoals?.length === 0 ? (
                <div className="empty-state">
                  <svg className="empty-state-icon w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <p className="empty-state-title">No Active Goals</p>
                  <p className="empty-state-description">Set a goal to stay motivated and track progress</p>
                  <Link to="/goals" className="btn-primary btn-sm">Create Goal</Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {activeGoals.slice(0, 4).map(goal => (
                    <Link key={goal.id} to={`/goals/${goal.id}`} className="block p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 truncate">{goal.name}</h4>
                          <p className="text-sm text-gray-500">{goal.type.replace('_', ' ')} • {goal.daysRemaining} days left</p>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-lg font-bold text-primary-600">{goal.progress}%</p>
                          <div className="w-24 h-2 bg-gray-100 rounded-full mt-1 overflow-hidden">
                            <div
                              className="h-full bg-primary-500 rounded-full transition-all duration-300"
                              style={{ width: `${goal.progress}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Workouts</h3>
              <Link to="/workouts" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                View All
              </Link>
            </div>
            <div className="card-body p-0">
              {recentWorkouts?.length === 0 ? (
                <div className="empty-state py-8">
                  <p className="empty-state-title">No Recent Workouts</p>
                  <p className="empty-state-description">Start your first workout to see it here</p>
                  <Link to="/workouts" className="btn-primary btn-sm">Create Workout</Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {recentWorkouts.slice(0, 5).map(workout => (
                    <Link key={workout._id} to={`/workouts/${workout._id}`} className="block p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">{workout.name}</h4>
                          <p className="text-sm text-gray-500">{workout.type} • {workout.duration}min • {formatVolume(workout.totalVolume)} volume</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">{formatDate(workout.completedAt)}</p>
                          {workout.rating && (
                            <div className="flex items-center gap-1 text-yellow-500">
                              {[1,2,3,4,5].map(star => (
                                <svg key={star} className="w-4 h-4" fill={star <= workout.rating ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                </svg>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Upcoming Workouts</h3>
              <Link to="/workouts" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                View All
              </Link>
            </div>
            <div className="card-body p-0">
              {upcomingWorkouts?.length === 0 ? (
                <div className="empty-state py-8">
                  <p className="empty-state-title">No Upcoming Workouts</p>
                  <p className="empty-state-description">Plan your next workout session</p>
                  <Link to="/workouts" className="btn-primary btn-sm">Schedule Workout</Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {upcomingWorkouts.slice(0, 5).map(workout => (
                    <Link key={workout._id} to={`/workouts/${workout._id}`} className="block p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">{workout.name}</h4>
                          <p className="text-sm text-gray-500">{workout.type} • {formatDateTime(workout.scheduledDate)}</p>
                        </div>
                        <span className="badge badge-primary">Planned</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const formatVolume = (volume) => {
  if (volume >= 1000000) return `${(volume / 1000000).toFixed(1)}M`;
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)}K`;
  return volume.toLocaleString();
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export default Dashboard;