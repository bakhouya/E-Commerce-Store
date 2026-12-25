

import { Tag, FileText } from 'lucide-react';
import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import { TextInput, Switch } from '@/components/forms';
import { ImageUpload } from '@/components/forms/ImageUpload';
import type { ServiceFormData } from '@/schemas/service.schema';

interface Props {
  register: UseFormRegister<ServiceFormData>;
  errors: FieldErrors<ServiceFormData>;
  imagePreview?: string | null;
  onImageSelect: (file: File) => void;
  onImageRemove: () => void;
}

export default function ServiceForm({
  register,
  errors,
  imagePreview,
  onImageSelect,
  onImageRemove,
}: Props) {
  return (
    <div className="settings_section">
      <ImageUpload
        label="Image"
        value={imagePreview}
        onFileSelect={onImageSelect}
        onRemove={onImageRemove}
        aspect="16/9"
        hint="PNG, JPG, WebP: max 2 Mo"
      />

      <TextInput
        label="Titre"
        icon={Tag}
        placeholder="Ex: Livraison"
        error={errors.title?.message}
        {...register('title')}
      />

      <TextInput
        label="Description"
        icon={FileText}
        placeholder="Description du service..."
        error={errors.description?.message}
        {...register('description')}
      />

      <Switch
        label="Service actif"
        id="is_active"
        {...register('is_active')}
      />
    </div>
  );
}