

import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { UpdateSettingsFormData } from '@/schemas/settings.schema';
import { TextInput, Switch, FormHead } from '@/components/forms';
import { Wrench } from 'lucide-react';

interface Props {
  register: UseFormRegister<UpdateSettingsFormData>;
  errors: FieldErrors<UpdateSettingsFormData>;
}

export default function MaintenanceSection({ register, errors }: Props) {
  return (
    <div className="settings_section">

        <FormHead title="Maintenance"/>

        <TextInput
          label="Message affiché"
          icon={Wrench}
          placeholder="Le site est en maintenance..."
          error={errors.maintenance?.message?.message}
          {...register('maintenance.message')}
        />
        <Switch
          label="Activer le mode maintenance"
          description="Le site sera inaccessible aux visiteurs pendant la maintenance."
          {...register('maintenance.enabled')}
        />

       
    </div>
  );
}