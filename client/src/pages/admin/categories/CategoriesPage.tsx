import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import { toast } from 'sonner';
import AdminPage from '@/components/ui/AdminPage';
import CardPage from '@/components/ui/CardPage';

import { FormHead } from '@/components/forms';
import {FormModal, ConfirmModal } from '@/components/models';
import { Breadcrumb } from '@/components/ui/Breadcrumb';

import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/hooks/catalogs/useCategories';
import { useZodForm } from '@/hooks/useZodForm';
import { categorySchema, type CategoryFormData } from '@/schemas/category.schema';
import CategoryFiltersBar from './CategoryFilters';
import CategoriesList from './CategoriesTable';
import CategoryPagination from './CategoryPagination';
import CategoryForm from './CategoryForm';
import { ROUTES } from '@/routes/adminPath';
import type { CategoryFilters } from '@/types/category';

export default function CategoriesPage() {

    const navigate = useNavigate();
    const [filters, setFilters] = useState<CategoryFilters>({ page: 1, limit: 10 });

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);


    const { data, isLoading, isFetching } = useCategories(filters);
    const create = useCreateCategory();
    const update = useUpdateCategory();
    const remove = useDeleteCategory();

    const categories = data?.categories ?? [];
    const pagination = data?.pagination;

    const { register, handleSubmit, formState: { errors }, reset, getValues } = useZodForm<CategoryFormData>(categorySchema, {
      defaultValues: { title: '', description: '', is_active: true },
    });



    const openCreate = () => {
        setEditingId(null);
        setImageFile(null);
        setImagePreview(null);
        reset({ title: '', description: '', is_active: true });
        setModalOpen(true);
    };
    const openEdit = (id: string) => {
        const cat = categories.find((c) => c._id === id);
        if (!cat) return;
        setEditingId(id);
        setImageFile(null);
        setImagePreview(cat.image ?? null);
        reset({ title: cat.title, slug: cat.slug, description: cat.description ?? '', is_active: cat.is_active,});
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


    const handleImageSelect = (file: File) => {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    };
    const handleImageRemove = () => {
      setImageFile(null);
      setImagePreview(null);
    };
    const handleConfirmDelete = async () => {
      if (!deleteId) return;
      try {
        await remove.mutateAsync(deleteId);
        toast.success('Catégorie supprimée');
        closeDelete();
      } catch (error: any) {
        toast.error('Erreur', {
          description: error?.response?.data?.message || 'Une erreur est survenue',
        });
      }
    };
    const onSubmit = handleSubmit(async (data) => {
        const formData = new FormData();

        formData.append('title', data.title);
        if (data.description) formData.append('description', data.description);
        if (data.is_active !== undefined) {
            formData.append('is_active', String(data.is_active));
        }
        if (data.slug) formData.append('slug', data.slug);
        if (imageFile) formData.append('image', imageFile);

        try {
            if (editingId) {
              await update.mutateAsync({ id: editingId, formData });
              toast.success('Catégorie mise à jour', {description: 'Les modifications ont été enregistrées avec succès'});
            } else {
              await create.mutateAsync(formData);
              toast.success('Catégorie créée', {description: 'La nouvelle catégorie a été ajoutée avec succès'});
            }
            closeModal();
        } catch (error: any) {
            const message = error?.response?.data?.message || 'Une erreur est survenue';
            toast.error('Échec de l\'opération', {description: message });
        }
    });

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
            { label: 'Catégories' },
          ]}
        />

        <CardPage>

            <CategoryFiltersBar filters={filters} onChange={setFilters} onReset={handleReset} onCreate={openCreate}/>
            <div className="content_data gap_0">
                <FormHead title="Catégories" />
                <CategoriesList
                  categories={categories}
                  loading={isLoading || isFetching}
                  onEdit={openEdit}
                  onDelete={openDelete}
                />
                {pagination && (<CategoryPagination pagination={pagination} onPage={handlePage} />)}
            </div>

        </CardPage>

        <FormModal
            open={modalOpen}
            onClose={closeModal}
            title={editingId ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
            onSubmit={onSubmit}
            loading={create.isPending || update.isPending}
            submitLabel={editingId ? 'Mettre à jour' : 'Ajouter'}
            loadingLabel={editingId ? 'Mise à jour...' : 'Création...'}>
            <CategoryForm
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
          title="Supprimer la catégorie ?"
          message="Cette action est irréversible. La catégorie sera définitivement supprimée."
          confirmLabel="Supprimer"
        />

      </AdminPage>
    );

}