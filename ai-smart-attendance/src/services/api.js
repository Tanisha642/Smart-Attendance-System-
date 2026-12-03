/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/services/api.js */
import axios from 'axios';

// Initialize Axios client with base configurations
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to inject bearer token before each request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ai_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Helper to extract error message cleanly
export const getErrorMessage = (error) => {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  return error.message || 'Unable to connect to the server. Please check your network connection.';
};

// API Endpoints
export const authService = {
  login: async (username, password) => {
    const response = await API.post('/auth/login', { username, password });
    return response.data;
  },
  register: async (userData) => {
    const response = await API.post('/auth/register', userData);
    return response.data;
  }
};

export const studentService = {
  getStudents: async (params = {}) => {
    const response = await API.get('/students', { params });
    return response.data;
  },
  registerStudent: async (studentData) => {
    const response = await API.post('/students', studentData);
    return response.data;
  },
  updateStudent: async (id, studentData) => {
    const response = await API.put(`/students/${id}`, studentData);
    return response.data;
  },
  deleteStudent: async (id) => {
    const response = await API.delete(`/students/${id}`);
    return response.data;
  }
};

export const attendanceService = {
  markAttendance: async (studentId, status, date, timeIn) => {
    const payload = { studentId, status };
    if (date) payload.date = date;
    if (timeIn) payload.timeIn = timeIn;
    const response = await API.post('/attendance', payload);
    return response.data;
  },
  markAttendanceBulk: async (records, date) => {
    const payload = { records };
    if (date) payload.date = date;
    const response = await API.post('/attendance/bulk', payload);
    return response.data;
  },
  getLogs: async (params = {}) => {
    const response = await API.get('/attendance', { params });
    return response.data;
  },
  getStudentHistory: async (studentId) => {
    const response = await API.get(`/attendance/student/${studentId}`);
    return response.data;
  },
  getDashboardStats: async () => {
    const response = await API.get('/attendance/dashboard-stats');
    return response.data;
  },
  getReportsSummary: async () => {
    const response = await API.get('/attendance/reports-summary');
    return response.data;
  }
};

export default API;
