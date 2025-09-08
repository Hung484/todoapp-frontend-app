import { Category } from './Category';
import { Reminder } from './Reminder';

export enum TaskPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export enum TaskStatus {
  TODO = 'ToDo',
  IN_PROGRESS = 'InProgress',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  dueDate?: string;
  priority: TaskPriority;
  status: TaskStatus;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  userId: number;
  categories?: Category[];
  reminders?: Reminder[];
}

export interface CreateTaskDTO {
  title: string;
  description?: string;
  dueDate?: string;
  priority: TaskPriority;
  categoryIds?: number[];
  reminderAt?: string;
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  dueDate?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  categoryIds?: number[];
  reminderAt?: string;
}