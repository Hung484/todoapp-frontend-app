import { create } from 'zustand';
import { Category, CreateCategoryDTO, UpdateCategoryDTO } from '../models/Category';
import { categoriesAPI } from '../services/api';

interface CategoryState {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  fetchCategories: () => Promise<void>;
  createCategory: (category: CreateCategoryDTO) => Promise<Category>;
  updateCategory: (id: number, category: UpdateCategoryDTO) => Promise<Category>;
  deleteCategory: (id: number) => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  isLoading: false,
  error: null,

  fetchCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const categories = await categoriesAPI.getCategories();
      set({ categories, isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch categories',
      });
    }
  },

  createCategory: async (category: CreateCategoryDTO) => {
    set({ isLoading: true, error: null });
    try {
      const newCategory = await categoriesAPI.createCategory(category);
      set(state => ({
        categories: [...state.categories, newCategory],
        isLoading: false,
      }));
      return newCategory;
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to create category',
      });
      throw error;
    }
  },

  updateCategory: async (id: number, category: UpdateCategoryDTO) => {
    set({ isLoading: true, error: null });
    try {
      const updatedCategory = await categoriesAPI.updateCategory(id, category);
      set(state => ({
        categories: state.categories.map(c => (c.id === id ? updatedCategory : c)),
        isLoading: false,
      }));
      return updatedCategory;
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to update category',
      });
      throw error;
    }
  },

  deleteCategory: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await categoriesAPI.deleteCategory(id);
      set(state => ({
        categories: state.categories.filter(category => category.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to delete category',
      });
      throw error;
    }
  },
}));