

export interface Service {
  _id: string;
  title: string;
  description?: string | null;
  image?: string | null;
  is_active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface ServicePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ServicesResponse {
  services: Service[];
  pagination: ServicePagination;
}

export interface ServiceFilters {
  page?: number;
  limit?: number;
  search?: string;
  is_active?: boolean;
}