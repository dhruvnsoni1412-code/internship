/**
 * Category API calls.
 */

import apiClient from "./apiClient";

/**
 * List all categories.
 * @param {boolean} activeOnly — filter to active categories
 */
export const getCategories = async (activeOnly = false) => {
  const response = await apiClient.get("/categories", {
    params: { active_only: activeOnly },
  });
  return response.data;
};

/**
 * Get a single category by ID.
 * @param {string} id
 */
export const getCategoryById = async (id) => {
  const response = await apiClient.get(`/categories/${id}`);
  return response.data;
};

/**
 * Create a new category (admin only).
 * @param {{ name: string, description?: string, is_active?: boolean }} payload
 */
export const createCategory = async (payload) => {
  const response = await apiClient.post("/categories", payload);
  return response.data;
};

/**
 * Update an existing category (admin only).
 * @param {string} id
 * @param {{ name?: string, description?: string, is_active?: boolean }} payload
 */
export const updateCategory = async (id, payload) => {
  const response = await apiClient.put(`/categories/${id}`, payload);
  return response.data;
};

/**
 * Delete a category (admin only).
 * @param {string} id
 */
export const deleteCategory = async (id) => {
  const response = await apiClient.delete(`/categories/${id}`);
  return response.data;
};
