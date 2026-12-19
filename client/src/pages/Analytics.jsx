import React, { useState, useEffect } from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import {
  WorkoutFrequencyChart,
  VolumeChart,
  DurationChart,
  CaloriesChart,
  RPEChart,
  WorkoutTypeChart,
  MuscleGroupChart,
  WeeklyActivityChart,
} from '../components/ProgressChart';
import { PersonalRecords } from '../components/PersonalRecords';
import { Heatmap } from '../components/Heatmap';

const Analytics = () => {
  const [period, setPeriod] = useState('month');
  const [year, setYear] = useState(new Date().getFullYear());

  const {
    progressCharts,
    personalRecords,
    heatmapData,
    loading,
    error,
    fetchProgressCharts,
    fetchPersonalRecords,
    fetchHeatmapData,
    clearError,
  } = useAnalytics();

  useEffect(() => {
    fetchProgressCharts(period);
    fetchPersonalRecords();
    fetchHeatmapData(year);
  }, [fetchProgressCharts, fetchPersonalRecords, fetchHeatmapData, period, year]);

  const periods = [
    { value: 'week', label: 'Last 7 Days' },
    { value: 'month', label: 'Last 30 Days' },
    { value: 'quarter', label: 'Last 90 Days' },
    { value: 'year', label: 'Last Year' },
  ];

  if (loading && !progressCharts) {
    return (
      <div className="page-container">
        <header className="page-header">
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        </header>
        <div className="page-content">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="card animate-pulse h-64"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-500 mt-1">Deep dive into your training data</p>
          </div>
          <div className="flex items-center gap-4">
            <select
              className="input w-48"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              {periods.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            <select
              className="input w-32"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <VolumeChart data={progressCharts?.volumeOverTime || []} />
          <DurationChart data={progressCharts?.durationOverTime || []} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <CaloriesChart data={progressCharts?.caloriesOverTime || []} />
          <RPEChart data={progressCharts?.rpeOverTime || []} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <WorkoutTypeChart data={progressCharts?.workoutsByType || []} />
          <MuscleGroupChart data={progressCharts?.muscleGroupDistribution || []} />
        </div>

        <div className="mb-6">
          <WeeklyActivityChart data={progressCharts?.workoutsByDayOfWeek || []} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <PersonalRecords records={personalRecords} />
          <Heatmap heatmap={heatmapData} year={year} />
        </div>
      </div>
    </div>
  );
};

export default Analytics;