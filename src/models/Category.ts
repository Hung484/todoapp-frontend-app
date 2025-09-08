export interface Category {
  id: number;
  name: string;
  userId: number;
}

export interface CreateCategoryDTO {
  name: string;
}

export interface UpdateCategoryDTO {
  name?: string;
}