/**
 * Authentication API calls.
 */

import apiClient from "./apiClient";

/**
 * Register a new user.
 * @param {{ email: string, password: string, display_name?: string }} payload
 */
export const register = async (payload) => {
  const response = await apiClient.post("/auth/register", payload);
  return response.data;
};

/**
 * Log in an existing user.
 * @param {{ email: string, password: string }} payload
 */
export const login = async (payload) => {
  const response = await apiClient.post("/auth/login", payload);
  return response.data;
};

/**
 * Refresh tokens.
 * @param {string} refreshToken
 */
export const refreshToken = async (refreshToken) => {
  const response = await apiClient.post("/auth/refresh", {
    refresh_token: refreshToken,
  });
  return response.data;
};

/**
 * Get the currently authenticated user's profile.
 */
export const getMe = async () => {
  const response = await apiClient.get("/auth/me");
  return response.data;
};
