import { useState, useCallback } from 'react';
import api from '../utils/api';

export const useAnalytics = () => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [progressCharts, setProgressCharts] = useState(null);
  const [personalRecords, setPersonalRecords] = useState(null);
  const [heatmapData, setHeatmapData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/analytics/dashboard');
      setDashboardStats(response.data.stats);
      return { success: true, stats: response.data.stats };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch dashboard stats';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProgressCharts = useCallback(async (period = 'month') => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/analytics/progress', { params: { period } });
      setProgressCharts(response.data.charts);
      return { success: true, charts: response.data.charts };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch progress charts';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPersonalRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/analytics/records');
      setPersonalRecords(response.data.records);
      return { success: true, records: response.data.records };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch personal records';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchHeatmapData = useCallback(async (year) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/analytics/heatmap', { params: { year } });
      setHeatmapData(response.data.heatmap);
      return { success: true, heatmap: response.data.heatmap, year: response.data.year };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch heatmap data';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    dashboardStats,
    progressCharts,
    personalRecords,
    heatmapData,
    loading,
    error,
    fetchDashboardStats,
    fetchProgressCharts,
    fetchPersonalRecords,
    fetchHeatmapData,
    clearError,
  };
};