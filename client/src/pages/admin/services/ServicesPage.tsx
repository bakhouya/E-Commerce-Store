

import { useState } from 'react';
import { Home } from 'lucide-react';
import { toast } from 'sonner';
import AdminPage from '@/components/ui/AdminPage';
import CardPage from '@/components/ui/CardPage';
import { FormHead } from '@/components/forms';
import { FormModal, ConfirmModal } from '@/components/models';
import { Breadcrumb } from '@/components/ui/Breadcrumb';

import {
  useServices,
  useCreateService,
  useUpdateService,
  useDeleteService,
} from '@/hooks/catalogs/useServices';
import { useZodForm } from '@/hooks/useZodForm';
import { serviceSchema, type ServiceFormData } from '@/schemas/service.schema';
import ServiceFiltersBar from './ServiceFilters';
import ServicesList from './ServicesList';
import ServicePagination from './ServicePagination';
import ServiceForm from './ServiceForm';
import { ROUTES } from '@/routes/adminPath';
import type { ServiceFilters } from '@/types/service';

export default function ServicesPage() {
  const [filters, setFilters] = useState<ServiceFilters>({
    page: 1,
    limit: 10,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading, isFetching } = useServices(filters);
  const create = useCreateService();
  const update = useUpdateService();
  const remove = useDeleteService();

  const services = data?.services ?? [];
  const pagination = data?.pagination;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useZodForm<ServiceFormData>(serviceSchema, {
    defaultValues: { title: '', description: '', is_active: true },
  });

  /* ---------- Open modals ---------- */
  const openCreate = () => {
    setEditingId(null);
    setImageFile(null);
    setImagePreview(null);
    reset({ title: '', description: '', is_active: true });
    setModalOpen(true);
  };

  const openEdit = (id: string) => {
    const srv = services.find((s) => s._id === id);
    if (!srv) return;
    setEditingId(id);
    setImageFile(null);
    setImagePreview(srv.image ?? null);
    reset({
      title: srv.title,
      description: srv.description ?? '',
      is_active: srv.is_active,
    });
    setModalOpen(true);
  };

  const openDelete = (id: string) => {
    setDeleteId(id);
    setConfirmOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setImageFile(null);
    setImagePreview(null);
  };

  const closeDelete = () => {
    setConfirmOpen(false);
    setDeleteId(null);
  };

  /* ---------- Image ---------- */
  const handleImageSelect = (file: File) => {
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleImageRemove = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  /* ---------- Delete ---------- */
  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await remove.mutateAsync(deleteId);
      toast.success('Service supprimé', {
        description: 'Le service a été supprimé avec succès',
      });
      closeDelete();
    } catch (error: any) {
      toast.error('Échec de la suppression', {
        description:
          error?.response?.data?.message || 'Une erreur est survenue',
      });
    }
  };

  /* ---------- Submit ---------- */
  const onSubmit = handleSubmit(async (data) => {
    const formData = new FormData();

    formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    if (data.is_active !== undefined) {
      formData.append('is_active', String(data.is_active));
    }
    if (imageFile) formData.append('image', imageFile);

    try {
      if (editingId) {
        await update.mutateAsync({ id: editingId, formData });
        toast.success('Service mis à jour', {
          description: 'Les modifications ont été enregistrées avec succès',
        });
      } else {
        await create.mutateAsync(formData);
        toast.success('Service créé', {
          description: 'Le nouveau service a été ajouté avec succès',
        });
      }
      closeModal();
    } catch (error: any) {
      toast.error("Échec de l'opération", {
        description:
          error?.response?.data?.message || 'Une erreur est survenue',
      });
    }
  });

  /* ---------- Pagination ---------- */
  const handleReset = () => setFilters({ page: 1, limit: 10 });
  const handlePage = (page: number) => {
    setFilters((f) => ({ ...f, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AdminPage>
      <Breadcrumb
        items={[
          { label: 'Accueil', to: ROUTES.ADMIN, icon: <Home size={18} /> },
          { label: 'Services' },
        ]}
      />

      <CardPage>
        <ServiceFiltersBar
          filters={filters}
          onChange={setFilters}
          onReset={handleReset}
          onCreate={openCreate}
        />

        <div className="content_data gap_0">
          <FormHead title="Services" />
          <ServicesList
            services={services}
            loading={isLoading || isFetching}
            onEdit={openEdit}
            onDelete={openDelete}
          />
          {pagination && (
            <ServicePagination pagination={pagination} onPage={handlePage} />
          )}
        </div>
      </CardPage>

      <FormModal
        open={modalOpen}
        onClose={closeModal}
        title={editingId ? 'Modifier le service' : 'Nouveau service'}
        onSubmit={onSubmit}
        loading={create.isPending || update.isPending}
        submitLabel={editingId ? 'Mettre à jour' : 'Ajouter'}
        loadingLabel={editingId ? 'Mise à jour...' : 'Création...'}
      >
        <ServiceForm
          register={register}
          errors={errors}
          imagePreview={imagePreview}
          onImageSelect={handleImageSelect}
          onImageRemove={handleImageRemove}
        />
      </FormModal>

      <ConfirmModal
        open={confirmOpen}
        onClose={closeDelete}
        onConfirm={handleConfirmDelete}
        loading={remove.isPending}
        title="Supprimer le service ?"
        message="Cette action est irréversible. Le service sera définitivement supprimé."
        confirmLabel="Supprimer"
      />
    </AdminPage>
  );
}