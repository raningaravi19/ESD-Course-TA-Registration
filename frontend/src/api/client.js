import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'http://localhost:8080';

export const TOKEN_STORAGE_KEY = 'academic_erp_token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function extractApiError(error) {
  if (error?.response?.data) {
    const data = error.response.data;
    return {
      status: data.status || error.response.status,
      error: data.error || error.response.statusText || 'Request Error',
      message: data.message || 'An error occurred while processing your request.',
      validationErrors: data.validationErrors || null,
    };
  }
  if (error?.request) {
    return {
      status: 0,
      error: 'Network Error',
      message: 'Unable to reach the Academic ERP backend server. Please verify it is running.',
      validationErrors: null,
    };
  }
  return {
    status: 0,
    error: 'Unexpected Error',
    message: error?.message || 'An unexpected client error occurred.',
    validationErrors: null,
  };
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      const parsed = extractApiError(error);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      if (unauthorizedHandler) {
        unauthorizedHandler(parsed.message);
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  getStatus: () => apiClient.get('/api/auth/status'),
  getMe: () => apiClient.get('/api/auth/me'),
  logout: () => apiClient.post('/api/auth/logout'),
};

export const facultyApi = {
  getMyCourses: () => apiClient.get('/api/faculty/courses'),
  searchStudents: (query = '') =>
    apiClient.get('/api/faculty/students', { params: query ? { q: query } : {} }),
  getMyTas: (courseId = null) =>
    apiClient.get('/api/faculty/tas', { params: courseId ? { courseId } : {} }),
  allocateTa: (courseId, studentId) =>
    apiClient.post('/api/faculty/tas', { courseId, studentId }),
  removeTa: (allocationId) => apiClient.delete(`/api/faculty/tas/${allocationId}`),
};

export const adminApi = {
  getAllCourses: () => apiClient.get('/api/admin/courses'),
  getAllFaculty: () => apiClient.get('/api/admin/faculty'),
  getAllStudents: (query = '') =>
    apiClient.get('/api/admin/students', { params: query ? { q: query } : {} }),
  getAllFacultyCourses: () => apiClient.get('/api/admin/faculty-courses'),
  assignFacultyCourse: (facultyId, courseId) =>
    apiClient.post('/api/admin/faculty-courses', { facultyId, courseId }),
  unassignFacultyCourse: (mappingId) =>
    apiClient.delete(`/api/admin/faculty-courses/${mappingId}`),
  getAllTas: (courseId = null) =>
    apiClient.get('/api/admin/tas', { params: courseId ? { courseId } : {} }),
  removeTa: (allocationId) => apiClient.delete(`/api/admin/tas/${allocationId}`),
};

export default apiClient;
