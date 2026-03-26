/**
 * useCategories — custom hook for category CRUD operations.
 *
 * Provides: categories, loading, error, fetch, create, update, remove.
 */

import { useState, useEffect, useCallback } from "react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../api/categoryApi";

const useCategories = (autoFetch = true) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ── Fetch all categories ───────────────────────────────────
  const fetchCategories = useCallback(async (activeOnly = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCategories(activeOnly);
      if (res.success) {
        setCategories(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Create ─────────────────────────────────────────────────
  const create = useCallback(async (payload) => {
    setError(null);
    try {
      const res = await createCategory(payload);
      if (res.success) {
        setCategories((prev) => [res.data, ...prev]);
      }
      return res;
    } catch (err) {
      const msg = err.response?.data?.detail || "Failed to create category";
      setError(msg);
      throw new Error(msg);
    }
  }, []);

  // ── Update ─────────────────────────────────────────────────
  const update = useCallback(async (id, payload) => {
    setError(null);
    try {
      const res = await updateCategory(id, payload);
      if (res.success) {
        setCategories((prev) =>
          prev.map((cat) => (cat.id === id ? res.data : cat))
        );
      }
      return res;
    } catch (err) {
      const msg = err.response?.data?.detail || "Failed to update category";
      setError(msg);
      throw new Error(msg);
    }
  }, []);

  // ── Delete ─────────────────────────────────────────────────
  const remove = useCallback(async (id) => {
    setError(null);
    try {
      const res = await deleteCategory(id);
      if (res.success) {
        setCategories((prev) => prev.filter((cat) => cat.id !== id));
      }
      return res;
    } catch (err) {
      const msg = err.response?.data?.detail || "Failed to delete category";
      setError(msg);
      throw new Error(msg);
    }
  }, []);

  // Auto-fetch on mount if enabled
  useEffect(() => {
    if (autoFetch) {
      fetchCategories();
    }
  }, [autoFetch, fetchCategories]);

  return {
    categories,
    loading,
    error,
    fetchCategories,
    create,
    update,
    remove,
  };
};

export default useCategories;
