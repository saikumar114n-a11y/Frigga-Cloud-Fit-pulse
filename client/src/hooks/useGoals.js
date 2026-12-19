import { useState, useCallback } from 'react';
import api from '../utils/api';

export const useGoals = () => {
  const [goals, setGoals] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 20,
  });

  const fetchGoals = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/goals', { params });
      setGoals(response.data.goals);
      setPagination(response.data.pagination);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch goals';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchGoal = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/goals/${id}`);
      return { success: true, goal: response.data.goal };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch goal';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const createGoal = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/goals', data);
      setGoals(prev => [response.data.goal, ...prev]);
      return { success: true, goal: response.data.goal };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create goal';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateGoal = useCallback(async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(`/goals/${id}`, data);
      setGoals(prev => prev.map(g => g._id === id ? response.data.goal : g));
      return { success: true, goal: response.data.goal };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update goal';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteGoal = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/goals/${id}`);
      setGoals(prev => prev.filter(g => g._id !== id));
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete goal';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProgress = useCallback(async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(`/goals/${id}/progress`, data);
      setGoals(prev => prev.map(g => g._id === id ? response.data.goal : g));
      return { success: true, goal: response.data.goal };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update progress';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/goals/analytics');
      setAnalytics(response.data.analytics);
      return { success: true, analytics: response.data.analytics };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch analytics';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    goals,
    analytics,
    loading,
    error,
    pagination,
    fetchGoals,
    fetchGoal,
    createGoal,
    updateGoal,
    deleteGoal,
    updateProgress,
    fetchAnalytics,
    clearError,
  };
};