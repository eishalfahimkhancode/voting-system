import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor - attach token
api.interceptors.request.use(
  (config) => {
    const userToken = localStorage.getItem('userToken');
    const adminToken = localStorage.getItem('adminToken');
    const token = adminToken || userToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAdmin = !!localStorage.getItem('adminToken');
      localStorage.removeItem('userToken');
      localStorage.removeItem('adminToken');
      const currentPath = window.location.pathname;
      if (isAdmin && !currentPath.includes('/admin/login')) {
        window.location.href = '/admin/login';
      } else if (!isAdmin && !currentPath.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  adminLogin: (data) => api.post('/auth/admin-login', data),
  getMe: () => api.get('/auth/me'),
  checkCnic: (data) => api.post('/auth/check-cnic', data),
};

// Candidate services
export const candidateService = {
  getAll: (params) => api.get('/candidates', { params }),
  getOne: (id) => api.get(`/candidates/${id}`),
  create: (formData) => api.post('/candidates', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/candidates/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/candidates/${id}`),
};

// Vote services
export const voteService = {
  cast: (candidateId) => api.post('/votes/cast', { candidateId }),
  getResults: () => api.get('/votes/results'),
  getStatus: () => api.get('/votes/status'),
  getAllVotes: () => api.get('/votes/all'),
  getLedger: () => api.get('/votes/ledger'),
  getReceiptUrl: () => {
    const token = localStorage.getItem('userToken');
    const base = import.meta.env.VITE_API_URL || '/api';
    return `${base}/votes/receipt?token=${token}`;
  },
};

// User services
export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (formData) => api.put('/users/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  changePassword: (data) => api.put('/users/change-password', data),
};

// Admin services
export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleBlock: (id) => api.put(`/admin/users/${id}/block`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  toggleElection: () => api.put('/admin/election/toggle'),
  getAdminResults: () => api.get('/admin/election/results'),
  getDemographics: () => api.get('/admin/demographics'),
};

export default api;
