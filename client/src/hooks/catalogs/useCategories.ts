

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryService } from '@/api/category.service';
import type { CategoryFilters } from '@/types/category';

export const CATEGORIES_KEY = ['categories'] as const;


export const useCategories = (filters: CategoryFilters) => {
  return useQuery({
    queryKey: [...CATEGORIES_KEY, 'list', filters],
    queryFn: async () => {
      const res = await categoryService.list(filters);
      return res.data.data;
    },
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });
};
export const useActiveCategories = () => {
  return useQuery({
    queryKey: [...CATEGORIES_KEY, 'active'],
    queryFn: async () => {
      const res = await categoryService.active();
      return res.data.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};
export const useCategoryOptions = () => {
  return useQuery({
    queryKey: [...CATEGORIES_KEY, 'options'],
    queryFn: async () => {
      const res = await categoryService.options();
      return res.data.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};
export const useCategory = (id?: string) => {
  return useQuery({
    queryKey: [...CATEGORIES_KEY, 'byId', id],
    queryFn: async () => {
      const res = await categoryService.byId(id!);
      return res.data.data;
    },
    enabled: !!id,
  });
};
export const useCreateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => categoryService.create(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CATEGORIES_KEY });
    },
  });
};
export const useUpdateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) => categoryService.update(id, formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CATEGORIES_KEY });
    },
  });
};
export const useDeleteCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoryService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CATEGORIES_KEY });
    },
  });
};