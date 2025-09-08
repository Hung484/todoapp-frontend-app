import axios, { AxiosError } from 'axios';
import { AuthResponse, LoginDTO, RegisterDTO } from '../models/User';
import { Task, CreateTaskDTO, UpdateTaskDTO } from '../models/Task';
import { Category, CreateCategoryDTO, UpdateCategoryDTO } from '../models/Category';

const API_URL = '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials: LoginDTO): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },
  register: async (userData: RegisterDTO): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', userData);
    return response.data;
  },
  getProfile: async (): Promise<any> => {
    const response = await api.get('/users/profile');
    return response.data;
  },
};

// Tasks API
export const tasksAPI = {
  getTasks: async (): Promise<Task[]> => {
    const response = await api.get<Task[]>('/tasks');
    return response.data;
  },
  getTaskById: async (id: number): Promise<Task> => {
    const response = await api.get<Task>(`/tasks/${id}`);
    return response.data;
  },
  createTask: async (task: CreateTaskDTO): Promise<Task> => {
    const response = await api.post<Task>('/tasks', task);
    return response.data;
  },
  updateTask: async (id: number, task: UpdateTaskDTO): Promise<Task> => {
    const response = await api.patch<Task>(`/tasks/${id}`, task);
    return response.data;
  },
  deleteTask: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
  searchTasks: async (searchTerm: string): Promise<Task[]> => {
    const response = await api.get<Task[]>(`/tasks?search=${searchTerm}`);
    return response.data;
  },
  getTasksByCategory: async (categoryIds: number[]): Promise<Task[]> => {
    const response = await api.get<Task[]>(`/tasks?category=${categoryIds.join(',')}`);
    return response.data;
  },
};

// Categories API
export const categoriesAPI = {
  getCategories: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/categories');
    return response.data;
  },
  getCategoryById: async (id: number): Promise<Category> => {
    const response = await api.get<Category>(`/categories/${id}`);
    return response.data;
  },
  createCategory: async (category: CreateCategoryDTO): Promise<Category> => {
    const response = await api.post<Category>('/categories', category);
    return response.data;
  },
  updateCategory: async (id: number, category: UpdateCategoryDTO): Promise<Category> => {
    const response = await api.patch<Category>(`/categories/${id}`, category);
    return response.data;
  },
  deleteCategory: async (id: number): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};

export default api;