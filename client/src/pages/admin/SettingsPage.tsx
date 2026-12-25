import { useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useZodForm } from '@/hooks/useZodForm';
import { updateSettingsSchema, type UpdateSettingsFormData } from '@/schemas/settings.schema';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useBrandingDraft } from '@/store/useBrandingDraft';
import { useUpdateSettings } from '@/hooks/useSettings';
import SettingsTabs, { type SettingsTabKey } from './settings/SettingsTabs';
import GeneralSection from './settings/GeneralSection';
import ContactSection from './settings/ContactSection';
import SocialSection from './settings/SocialSection';
import ShippingSection from './settings/ShippingSection';
import MaintenanceSection from './settings/MaintenanceSection';
import BrandingSection from './settings/BrandingSection';
import { SubmitButton } from '@/components/forms';
import AnimatedTabContent from '@/components/ui/AnimatedTabContent';
import HeaderFormPage from "@/components/ui/HeaderFormPage" ;
import AdminPage from "@/components/ui/AdminPage" ;
import CardPage from "@/components/ui/CardPage" ;

export default function SettingsPage() {

    const settings                                      = useSettingsStore((s) => s.settings);
    const { logo, favicon, banner, clear: clearDraft }  = useBrandingDraft();
    const update                                        = useUpdateSettings();
    const [tab, setTab]                                 = useState<SettingsTabKey>('general');
    const [progress, setProgress]                       = useState<number>(0);

    const { register, handleSubmit, formState: { errors, isDirty }, reset } = useZodForm<UpdateSettingsFormData>(updateSettingsSchema, {
        defaultValues: {
          title: settings?.title ?? '',
          description: settings?.description ?? '',
          contact: {
            email: settings?.contact?.email ?? '',
            phone: settings?.contact?.phone ?? '',
          },
          socialLinks: {
            facebook: settings?.socialLinks?.facebook ?? '',
            whatsapp: settings?.socialLinks?.whatsapp ?? '',
            youtube: settings?.socialLinks?.youtube ?? '',
            instagram: settings?.socialLinks?.instagram ?? '',
            tiktok: settings?.socialLinks?.tiktok ?? '',
          },
          currency: {
            code: settings?.currency?.code ?? 'MAD',
            symbol: settings?.currency?.symbol ?? 'DH',
          },
          shipping: {
            cost: settings?.shipping?.cost ?? 0,
            free: settings?.shipping?.free ?? false,
            min: settings?.shipping?.min ?? 0,
          },
          maintenance: {
            enabled: settings?.maintenance?.enabled ?? false,
            message: settings?.maintenance?.message ?? '',
          },
        },
    });
    const hasNewFiles = Boolean(logo || favicon || banner);
    const onSubmit = async (data: UpdateSettingsFormData) => {
        setProgress(0);

        try {

            if (isDirty) { await update.mutateAsync({ data }); }
            if (hasNewFiles) {
                const fd = new FormData();
                if (logo) fd.append('logo', logo);
                if (favicon) fd.append('favicon', favicon);
                if (banner) fd.append('banner', banner);

                await update.mutateAsync({ data: fd, onProgress: setProgress });
            }

            reset(data);
            clearDraft();
            setProgress(0);
            toast.success('Paramètres enregistrés', { description: 'Vos modifications ont été sauvegardées'});
        } catch (error: any) {
            setProgress(0);
            const message = error?.response?.data?.message || 'Erreur lors de l\'enregistrement';
            toast.error('Enregistrement échoué', { description: message });
        }
    };

    return (

      <AdminPage>

          <HeaderFormPage
            title="Paramètres de la boutique"
            description="Gérez les informations, le contact, les réseaux sociaux, les images et le fonctionnement de votre boutique"
          />
          
          <CardPage>
              <SettingsTabs tab={tab} onChange={setTab} />
              <form className="content_form" onSubmit={handleSubmit(onSubmit)} noValidate>


                    <AnimatedTabContent tab={tab} className="settings_content">
                      {tab === 'general' && (
                        <GeneralSection register={register} errors={errors} />
                      )}

                      {tab === 'contact' && (
                        <ContactSection register={register} errors={errors} />
                      )}

                      {tab === 'social' && (
                        <SocialSection register={register} errors={errors} />
                      )}

                      {tab === 'shipping' && (
                        <ShippingSection register={register} errors={errors} />
                      )}

                      {tab === 'maintenance' && (
                        <MaintenanceSection register={register} errors={errors} />
                      )}

                      {tab === 'branding' && (
                        <BrandingSection
                          uploading={update.isPending}
                          progress={progress}
                        />
                      )}
                    </AnimatedTabContent>

                    <footer className="settings_footer">

                      <span className="settings_footer_hint">
                        {isDirty || hasNewFiles ? 'Vous avez des modifications non enregistrées' : 'Tous les paramètres sont à jour'}
                      </span>

                      <SubmitButton loading={update.isPending} disabled={!isDirty && !hasNewFiles}/>
                    
                    </footer>

              </form>
          </CardPage>

      </AdminPage>

    );

}