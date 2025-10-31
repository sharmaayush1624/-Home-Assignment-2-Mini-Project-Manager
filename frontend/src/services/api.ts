import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5086/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Scheduler types
export interface ScheduleTaskInput {
  title: string;
  estimatedHours: number;
  dueDate?: string;
  dependencies: string[];
}

export interface ScheduleRequest {
  tasks: ScheduleTaskInput[];
}

export interface ScheduleTaskOutput {
  title: string;
  recommendedStartDate?: string;
  recommendedEndDate?: string;
  estimatedHours: number;
  dependencies: string[];
  order: number;
  status: string;
}

export interface ScheduleResponse {
  recommendedOrder: string[];
  detailedSchedule: ScheduleTaskOutput[];
  hasCircularDependency: boolean;
  warnings: string[];
}

export const authApi = {
  register: async (email: string, password: string, name: string) => {
    const response = await api.post('/auth/register', { email, password, name });
    return response.data;
  },
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
};

export const projectApi = {
  getAll: async () => {
    const response = await api.get('/projects');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },
  create: async (data: { title: string; description?: string }) => {
    const response = await api.post('/projects', data);
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/projects/${id}`);
  },
  createTask: async (projectId: number, data: { title: string; dueDate?: string }) => {
    const response = await api.post(`/projects/${projectId}/tasks`, data);
    return response.data;
  },
};

export const taskApi = {
  update: async (taskId: number, data: any) => {
    const response = await api.put(`/tasks/${taskId}`, data);
    return response.data;
  },
  delete: async (taskId: number) => {
    await api.delete(`/tasks/${taskId}`);
  },
};

export const schedulerApi = {
  generateSchedule: async (projectId: number, request: ScheduleRequest): Promise<ScheduleResponse> => {
    const response = await api.post(`/v1/projects/${projectId}/schedule`, request);
    return response.data;
  },
  applySchedule: async (projectId: number, request: ScheduleRequest): Promise<any> => {
    const response = await api.post(`/v1/projects/${projectId}/schedule/apply`, request);
    return response.data;
  },
};

export default api;
