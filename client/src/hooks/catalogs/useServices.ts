
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceService } from '@/api/service.service';
import type { ServiceFilters } from '@/types/service';

export const SERVICES_KEY = ['services'] as const;

/* ---------- list ---------- */
export const useServices = (filters: ServiceFilters) => {
  return useQuery({
    queryKey: [...SERVICES_KEY, 'list', filters],
    queryFn: async () => {
      const res = await serviceService.list(filters);
      return res.data.data;
    },
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });
};

/* ---------- active ---------- */
export const useActiveServices = () => {
  return useQuery({
    queryKey: [...SERVICES_KEY, 'active'],
    queryFn: async () => {
      const res = await serviceService.active();
      return res.data.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};

/* ---------- byId ---------- */
export const useService = (id?: string) => {
  return useQuery({
    queryKey: [...SERVICES_KEY, 'byId', id],
    queryFn: async () => {
      const res = await serviceService.byId(id!);
      return res.data.data;
    },
    enabled: !!id,
  });
};

/* ---------- create ---------- */
export const useCreateService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => serviceService.create(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SERVICES_KEY });
    },
  });
};

/* ---------- update ---------- */
export const useUpdateService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      serviceService.update(id, formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SERVICES_KEY });
    },
  });
};

/* ---------- delete ---------- */
export const useDeleteService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => serviceService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SERVICES_KEY });
    },
  });
};