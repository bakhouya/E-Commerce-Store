

import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { UpdateSettingsFormData } from '@/schemas/settings.schema';
import { TextInput, FormHead } from '@/components/forms';
import { SiFacebook, SiWhatsapp, SiYoutube, SiInstagram, SiTiktok } from '@icons-pack/react-simple-icons';

interface Props {
  register: UseFormRegister<UpdateSettingsFormData>;
  errors: FieldErrors<UpdateSettingsFormData>;
}

export default function SocialSection({ register, errors }: Props) {
  
    return (
      <div className="settings_section">

        <FormHead title="Réseaux sociaux"/>

        <TextInput
          label="Facebook"
          icon={SiFacebook}   
          placeholder="https://facebook.com/..."
          error={errors.socialLinks?.facebook?.message}
          {...register('socialLinks.facebook')}
        />
        <TextInput
          label="WhatsApp"
          icon={SiWhatsapp}   
          placeholder="https://wa.me/212600000000"
          error={errors.socialLinks?.whatsapp?.message}
          {...register('socialLinks.whatsapp')}
        />
        <TextInput
          label="YouTube"
          icon={SiYoutube}    
          placeholder="https://youtube.com/@..."
          error={errors.socialLinks?.youtube?.message}
          {...register('socialLinks.youtube')}
        />
        <TextInput
          label="Instagram"
          icon={SiInstagram}  
          placeholder="https://instagram.com/..."
          error={errors.socialLinks?.instagram?.message}
          {...register('socialLinks.instagram')}
        />
        <TextInput
          label="TikTok"
          icon={SiTiktok}      
          placeholder="https://tiktok.com/@..."
          error={errors.socialLinks?.tiktok?.message}
          {...register('socialLinks.tiktok')}
        />
      </div>
    );

}
