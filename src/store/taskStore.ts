import { create } from 'zustand';
import { Task, CreateTaskDTO, UpdateTaskDTO } from '../models/Task';
import { tasksAPI } from '../services/api';

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  isLoading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  fetchTask: (id: number) => Promise<void>;
  createTask: (task: CreateTaskDTO) => Promise<Task>;
  updateTask: (id: number, task: UpdateTaskDTO) => Promise<Task>;
  deleteTask: (id: number) => Promise<void>;
  searchTasks: (searchTerm: string) => Promise<void>;
  filterTasksByCategory: (categoryIds: number[]) => Promise<void>;
  clearCurrentTask: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  currentTask: null,
  isLoading: false,
  error: null,

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await tasksAPI.getTasks();
      set({ tasks, isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch tasks',
      });
    }
  },

  fetchTask: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const task = await tasksAPI.getTaskById(id);
      set({ currentTask: task, isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch task details',
      });
    }
  },

  createTask: async (task: CreateTaskDTO) => {
    set({ isLoading: true, error: null });
    try {
      const newTask = await tasksAPI.createTask(task);
      set(state => ({
        tasks: [...state.tasks, newTask],
        isLoading: false,
      }));
      return newTask;
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to create task',
      });
      throw error;
    }
  },

  updateTask: async (id: number, task: UpdateTaskDTO) => {
    set({ isLoading: true, error: null });
    try {
      const updatedTask = await tasksAPI.updateTask(id, task);
      set(state => ({
        tasks: state.tasks.map(t => (t.id === id ? updatedTask : t)),
        currentTask: state.currentTask?.id === id ? updatedTask : state.currentTask,
        isLoading: false,
      }));
      return updatedTask;
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to update task',
      });
      throw error;
    }
  },

  deleteTask: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await tasksAPI.deleteTask(id);
      set(state => ({
        tasks: state.tasks.filter(task => task.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to delete task',
      });
      throw error;
    }
  },

  searchTasks: async (searchTerm: string) => {
    set({ isLoading: true, error: null });
    try {
      if (!searchTerm.trim()) {
        await get().fetchTasks();
        return;
      }
      const tasks = await tasksAPI.searchTasks(searchTerm);
      set({ tasks, isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to search tasks',
      });
    }
  },

  filterTasksByCategory: async (categoryIds: number[]) => {
    set({ isLoading: true, error: null });
    try {
      if (categoryIds.length === 0) {
        await get().fetchTasks();
        return;
      }
      const tasks = await tasksAPI.getTasksByCategory(categoryIds);
      set({ tasks, isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to filter tasks',
      });
    }
  },

  clearCurrentTask: () => {
    set({ currentTask: null });
  },
}));