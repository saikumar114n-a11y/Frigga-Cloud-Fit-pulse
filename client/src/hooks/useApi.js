import { useState, useCallback } from 'react';
import api from '../utils/api';

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const request = useCallback(async (method, url, data = null, config = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api[method](url, data, config);
      return { data: response.data, success: true };
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'An error occurred';
      setError(message);
      return { data: null, success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const get = useCallback((url, config) => request('get', url, null, config), [request]);
  const post = useCallback((url, data, config) => request('post', url, data, config), [request]);
  const patch = useCallback((url, data, config) => request('patch', url, data, config), [request]);
  const put = useCallback((url, data, config) => request('put', url, data, config), [request]);
  const del = useCallback((url, config) => request('delete', url, null, config), [request]);

  const clearError = useCallback(() => setError(null), []);

  return {
    loading,
    error,
    get,
    post,
    patch,
    put,
    delete: del,
    clearError,
  };
};

export const usePagination = (initialPage = 1, initialLimit = 20) => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const updatePagination = useCallback((pagination) => {
    if (pagination.currentPage) setPage(pagination.currentPage);
    if (pagination.totalItems !== undefined) setTotalItems(pagination.totalItems);
    if (pagination.totalPages) setTotalPages(pagination.totalPages);
    if (pagination.itemsPerPage) setLimit(pagination.itemsPerPage);
  }, []);

  const resetPagination = useCallback(() => {
    setPage(initialPage);
  }, [initialPage]);

  return {
    page,
    limit,
    totalItems,
    totalPages,
    setPage,
    setLimit,
    updatePagination,
    resetPagination,
  };
};