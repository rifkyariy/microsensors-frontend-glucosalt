import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Health Metrics API
export const healthApi = {
  createMetric: (data: {
    device_id: string;
    user_id: string;
    heart_rate: number;
    blood_oxygen: number;
  }) => apiClient.post('/health/metrics', data),
  
  getMetrics: (userId: string, params?: { start?: string; end?: string; interval?: string }) =>
    apiClient.get(`/health/metrics/${userId}`, { params }),
  
  getStats: (userId: string, params?: { start?: string; end?: string }) =>
    apiClient.get(`/health/stats/${userId}`, { params }),
};

// Users API
export const usersApi = {
  create: (data: any) => apiClient.post('/users', data),
  getAll: () => apiClient.get('/users'),
  getOne: (id: string) => apiClient.get(`/users/${id}`),
  update: (id: string, data: any) => apiClient.patch(`/users/${id}`, data),
  delete: (id: string) => apiClient.delete(`/users/${id}`),
};

// BMI API
export const bmiApi = {
  create: (data: { user_id: string; weight: number }) =>
    apiClient.post('/bmi', data),
  
  getHistory: (userId: string, limit?: number) =>
    apiClient.get(`/bmi/${userId}`, { params: { limit } }),
  
  getLatest: (userId: string) =>
    apiClient.get(`/bmi/${userId}/latest`),
};

// Diet API
export const dietApi = {
  create: (data: {
    user_id: string;
    meal_type: string;
    food_name: string;
    calories: number;
    carbs?: number;
    protein?: number;
    fat?: number;
  }) => apiClient.post('/diet', data),
  
  getRecords: (userId: string, params?: { date?: string; meal_type?: string }) =>
    apiClient.get(`/diet/${userId}`, { params }),
  
  getDailySummary: (userId: string, date?: string) =>
    apiClient.get(`/diet/${userId}/daily`, { params: { date } }),
  
  searchFood: (query: string) =>
    apiClient.get('/diet/food/search', { params: { q: query } }),
};

export default apiClient;
