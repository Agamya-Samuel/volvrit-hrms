import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Get token from localStorage (client-side)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      console.log(`API Request [${config.method?.toUpperCase()}] ${config.url}: has token =`, !!token);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    console.error('API Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear tokens from localStorage
      // Note: NextAuth middleware will handle the actual redirect
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  register: (data: {
    name: string;
    email: string;
    password: string;
    role?: string;
    department?: string;
  }) => api.post('/auth/register', data),

  getMe: () => api.get('/auth/me'),
};

// Employee API
export const employeeAPI = {
  getAll: (params?: { search?: string; department?: string; status?: string }) =>
    api.get('/employees', { params }),

  getById: (id: string) => api.get(`/employees/${id}`),

  update: (id: string, data: { name?: string; department?: string; isActive?: boolean }) =>
    api.put(`/employees/${id}`, data),

  delete: (id: string) => api.delete(`/employees/${id}`),

  getAttendance: (id: string, params?: { startDate?: string; endDate?: string; limit?: number; skip?: number }) =>
    api.get(`/employees/${id}/attendance`, { params }),
};

// Attendance API
export const attendanceAPI = {
  checkIn: (notes?: string) => api.post('/attendance/checkin', { notes }),

  checkOut: () => api.post('/attendance/checkout'),

  getMyAttendance: (params?: { limit?: number; skip?: number; startDate?: string; endDate?: string }) =>
    api.get('/attendance/me', { params }),

  getTodayAttendance: () => api.get('/attendance/today'),

  getAllAttendance: (params?: {
    limit?: number;
    skip?: number;
    startDate?: string;
    endDate?: string;
    userId?: string;
    status?: string;
  }) => api.get('/attendance/all', { params }),

  getDashboardStats: () => api.get('/attendance/dashboard/stats'),

  update: (id: string, data: {
    status?: string;
    notes?: string;
    checkInTime?: string;
    checkOutTime?: string;
  }) => api.put(`/attendance/${id}`, data),

  delete: (id: string) => api.delete(`/attendance/${id}`),
};

// Set token in localStorage
export const setAuthToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('token', token);
  }
};

// Remove token from localStorage
export const removeAuthToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// Get token from localStorage
export const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

// Get user from localStorage
export const getAuthUser = () => {
  if (typeof window !== 'undefined') {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }
  return null;
};

// Set user in localStorage
export const setAuthUser = (user: any) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('user', JSON.stringify(user));
  }
};

export default api;
