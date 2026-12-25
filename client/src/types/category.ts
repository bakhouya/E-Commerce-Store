


export interface Category {
  _id: string;
  title: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  is_active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CategoryPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface CategoriesResponse {
  categories: Category[];
  pagination: CategoryPagination;
}

export interface CategoryFilters {
  page?: number;
  limit?: number;
  search?: string;
  is_active?: boolean;
}