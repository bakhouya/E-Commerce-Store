

import { UserRound, Mail, Phone, AtSign, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { UpdateProfileFormData } from '@/schemas/profile.schema';
import { TextInput, SubmitButton, FormHead } from '@/components/forms';
import { useUpdateProfile } from '@/hooks/profile/useUpdateProfile';
import { useAppStore } from '@/store/useAppStore';;

interface Props {
    register: UseFormRegister<UpdateProfileFormData>;
    errors: FieldErrors<UpdateProfileFormData>;
    isDirty: boolean;
    reset: (data?: UpdateProfileFormData) => void;
    getValues: () => UpdateProfileFormData;
}

export default function ProfileForm({ register, errors, isDirty, reset, getValues }: Props) {

    const user = useAppStore((s) => s.user);
    const update = useUpdateProfile();

    const onSubmit = async (data: UpdateProfileFormData) => {
        try {
        await update.mutateAsync(data);
        reset(data);
        toast.success('Profil mis à jour', {
            description: 'Vos informations ont été sauvegardées',
        });
        } catch (error: any) {
        const message =
            error?.response?.data?.message || 'Erreur lors de la mise à jour';
        toast.error('Échec de la mise à jour', { description: message });
        }
    };

    return (
        <form className="content_form" onSubmit={(e) => e.preventDefault()} noValidate>

            <div className="settings_content">
                <div className="settings_section">
                    <FormHead title="Informations personnels"/>

                    <TextInput
                        label="Nom d'utilisateur"
                        icon={AtSign}
                        placeholder="Entrez votre nom d'utilisateur"
                        error={errors.username?.message}
                        warn="Ce nom d'utilisateur est utilisé pour vous connecter, Modifiez-le avec précaution"
                        {...register('username')}
                    />

                    <TextInput
                        label="Nom complet"
                        icon={UserRound}
                        placeholder="Entrez votre nom complet"
                        error={errors.full_name?.message}
                        {...register('full_name')}
                    />

                    <TextInput
                        label="Email"
                        type="email"
                        icon={Mail}
                        placeholder="Entrez votre email"
                        error={errors.email?.message}
                        {...register('email')}
                    />

                    <TextInput
                        label="Téléphone"
                        type="tel"
                        icon={Phone}
                        placeholder="Entrez votre numéro de téléphone"
                        error={errors.phone?.message}
                        warn="Utilisé pour la livraison et les notifications. Format attendu : +212 6XX XXX XXX"
                        {...register('phone')}
                    />

                </div>
            </div>

            <footer className="settings_footer">

                <span className="settings_footer_hint">
                    {isDirty ? 'Vous avez des modifications non enregistrées' : 'Tous les paramètres sont à jour'}
                </span>

                <SubmitButton
                    loading={update.isPending}
                    disabled={!isDirty}
                    label="Enregistrer"
                    loadingLabel="Enregistrement..."
                    onClick={() => onSubmit(getValues())}
                />
            </footer>


        </form>
    );

}