import { useState, useCallback } from 'react';
import api from '../utils/api';

export const useExercises = () => {
  const [exercises, setExercises] = useState([]);
  const [filters, setFilters] = useState({
    categories: [],
    muscleGroups: [],
    equipment: [],
    difficulties: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 20,
  });

  const fetchExercises = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/exercises', { params });
      setExercises(response.data.exercises);
      setPagination(response.data.pagination);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch exercises';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExercise = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/exercises/${id}`);
      return { success: true, exercise: response.data.exercise };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch exercise';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const createExercise = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/exercises', data);
      setExercises(prev => [response.data.exercise, ...prev]);
      return { success: true, exercise: response.data.exercise };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create exercise';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateExercise = useCallback(async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(`/exercises/${id}`, data);
      setExercises(prev => prev.map(e => e._id === id ? response.data.exercise : e));
      return { success: true, exercise: response.data.exercise };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update exercise';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteExercise = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/exercises/${id}`);
      setExercises(prev => prev.filter(e => e._id !== id));
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete exercise';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await api.get('/exercises/categories');
      setFilters(response.data.filters);
      return { success: true, filters: response.data.filters };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch categories';
      setError(message);
      return { success: false, message };
    }
  }, []);

  const seedExercises = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/exercises/seed');
      return { success: true, count: response.data.count };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to seed exercises';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    exercises,
    filters,
    loading,
    error,
    pagination,
    fetchExercises,
    fetchExercise,
    createExercise,
    updateExercise,
    deleteExercise,
    fetchCategories,
    seedExercises,
    clearError,
  };
};