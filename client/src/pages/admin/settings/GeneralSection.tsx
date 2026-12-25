

import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { UpdateSettingsFormData } from '@/schemas/settings.schema';
import { TextInput, FormHead } from '@/components/forms';
import { Store, Tags } from 'lucide-react';

interface Props {
  register: UseFormRegister<UpdateSettingsFormData>;
  errors: FieldErrors<UpdateSettingsFormData>;
}

export default function GeneralSection({ register, errors }: Props) {
  return (
    <div className="settings_section">

        <FormHead title="Informations générales"/>

        <TextInput
            label="Titre de la boutique"
            icon={Store}
            placeholder="Ex: Agoura Maroc"
            error={errors.title?.message}
            {...register('title')}
        />

        <TextInput
            label="Description"
            icon={Tags}
            placeholder="La meilleure boutique en ligne au Maroc..."
            error={errors.description?.message}
            {...register('description')}
        />
    </div>
  );
}