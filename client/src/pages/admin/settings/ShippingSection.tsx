


import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { UpdateSettingsFormData } from '@/schemas/settings.schema';
import { TextInput, Switch, FormHead } from '@/components/forms';
import { Truck, Package, BadgeCheck } from 'lucide-react';

interface Props {
  register: UseFormRegister<UpdateSettingsFormData>;
  errors: FieldErrors<UpdateSettingsFormData>;
}

export default function ShippingSection({ register, errors }: Props) {
  return (
    <div className="settings_section">

      <FormHead title="Livraison"/>
      <TextInput
          label="Frais de livraison (DH)"
          type="number"
          step="0.01"
          icon={Truck}
          placeholder="35"
          error={errors.shipping?.cost?.message}
          {...register('shipping.cost', { valueAsNumber: true })}
      />

      <TextInput
        label="Livraison gratuite à partir de (DH)"
        type="number"
        step="0.01"
        icon={BadgeCheck}
        placeholder="400"
        error={errors.shipping?.min?.message}
        {...register('shipping.min', { valueAsNumber: true })}
      />

      <Switch
          label="Livraison gratuite activée"
          description="Activer la livraison gratuite à partir d'un montant minimum."
          {...register('shipping.free')}
      />
    </div>
  );
}