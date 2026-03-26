import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_URL = `${API_BASE_URL}/api/v1`;

console.log('[API Configuration] Base URL:', API_BASE_URL);
console.log('[API Configuration] Full API URL:', API_URL);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add Interceptor for JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const jewelleryApi = {
  getAll: (categoryId?: string) => api.get('/jewellery/', { params: { category_id: categoryId } }),
  getFeatured: (limit: number = 5) => api.get('/jewellery/featured', { params: { limit } }),
  getRecommendations: (params: { face_shape: string; skin_tone: string; gender?: string }) => 
    api.get('/jewellery/recommendations', { params }),
};

export const predictionApi = {
  analyze: (data: { imageBase64: string; user_id?: string | null }) => api.post('/analyze-face', data),
};

export const authApi = {
  login: (data: any) => api.post('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refresh_token: refreshToken }),
  getMe: () => api.get('/auth/me'),
};

export default api;
