

import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { UpdateSettingsFormData } from '@/schemas/settings.schema';
import { TextInput, FormHead } from '@/components/forms';
import { Mail, Phone } from 'lucide-react';

interface Props {
  register: UseFormRegister<UpdateSettingsFormData>;
  errors: FieldErrors<UpdateSettingsFormData>;
}

export default function ContactSection({ register, errors }: Props) {
  return (
    <div className="settings_section">

      <FormHead title="Coordonnées"/>
      
      <TextInput
        label="Email"
        type="email"
        icon={Mail}
        placeholder="contact@agouramaroc.com"
        error={errors.contact?.email?.message}
        {...register('contact.email')}
      />

      <TextInput
        label="Téléphone"
        type="tel"
        icon={Phone}
        placeholder="+212600000000"
        error={errors.contact?.phone?.message}
        {...register('contact.phone')}
      />
    </div>
  );
}