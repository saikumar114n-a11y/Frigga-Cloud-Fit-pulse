import { useState, useCallback } from 'react';
import api from '../utils/api';

export const useWorkouts = () => {
  const [workouts, setWorkouts] = useState([]);
  const [currentWorkout, setCurrentWorkout] = useState(null);
  const [stats, setStats] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 20,
  });

  const fetchWorkouts = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/workouts', { params });
      setWorkouts(response.data.workouts);
      setPagination(response.data.pagination);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch workouts';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchWorkout = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/workouts/${id}`);
      setCurrentWorkout(response.data.workout);
      return { success: true, workout: response.data.workout };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch workout';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const createWorkout = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/workouts', data);
      setWorkouts(prev => [response.data.workout, ...prev]);
      return { success: true, workout: response.data.workout };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create workout';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateWorkout = useCallback(async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(`/workouts/${id}`, data);
      setWorkouts(prev => prev.map(w => w._id === id ? response.data.workout : w));
      if (currentWorkout?._id === id) {
        setCurrentWorkout(response.data.workout);
      }
      return { success: true, workout: response.data.workout };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update workout';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, [currentWorkout]);

  const deleteWorkout = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/workouts/${id}`);
      setWorkouts(prev => prev.filter(w => w._id !== id));
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete workout';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const startWorkout = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/workouts/${id}/start`);
      if (currentWorkout?._id === id) {
        setCurrentWorkout(response.data.workout);
      }
      setWorkouts(prev => prev.map(w => w._id === id ? response.data.workout : w));
      return { success: true, workout: response.data.workout };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to start workout';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, [currentWorkout]);

  const completeWorkout = useCallback(async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/workouts/${id}/complete`, data);
      if (currentWorkout?._id === id) {
        setCurrentWorkout(response.data.workout);
      }
      setWorkouts(prev => prev.map(w => w._id === id ? response.data.workout : w));
      return { success: true, workout: response.data.workout };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to complete workout';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, [currentWorkout]);

  const updateSet = useCallback(async (id, exerciseIndex, setIndex, setData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(`/workouts/${id}/sets`, {
        exerciseIndex,
        setIndex,
        ...setData,
      });
      if (currentWorkout?._id === id) {
        setCurrentWorkout(response.data.workout);
      }
      setWorkouts(prev => prev.map(w => w._id === id ? response.data.workout : w));
      return { success: true, workout: response.data.workout };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update set';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, [currentWorkout]);

  const fetchStats = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/workouts/stats', { params });
      setStats(response.data.stats);
      return { success: true, stats: response.data.stats };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch stats';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/workouts/templates');
      setTemplates(response.data.templates);
      return { success: true, templates: response.data.templates };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch templates';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const createFromTemplate = useCallback(async (templateId, data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/workouts/${templateId}/from-template`, data);
      setWorkouts(prev => [response.data.workout, ...prev]);
      return { success: true, workout: response.data.workout };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create workout from template';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    workouts,
    currentWorkout,
    stats,
    templates,
    loading,
    error,
    pagination,
    fetchWorkouts,
    fetchWorkout,
    createWorkout,
    updateWorkout,
    deleteWorkout,
    startWorkout,
    completeWorkout,
    updateSet,
    fetchStats,
    fetchTemplates,
    createFromTemplate,
    clearError,
    setCurrentWorkout,
  };
};