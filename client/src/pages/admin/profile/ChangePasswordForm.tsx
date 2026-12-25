import { LockKeyhole, KeyRound, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useZodForm } from '@/hooks/useZodForm';
import { updatePasswordSchema, type UpdatePasswordFormData } from '@/schemas/profile.schema';
import { useChangePassword } from '@/hooks/profile/useUpdateProfile';
import { TextInput, PasswordInput, SubmitButton, FormHead } from '@/components/forms';

export default function ChangePasswordForm() {

    const changePassword = useChangePassword();

    const { register, handleSubmit, formState: { errors, isDirty }, reset } = useZodForm<UpdatePasswordFormData>(updatePasswordSchema, {
            defaultValues: {
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
            },
    });

    const onSubmit = async (data: UpdatePasswordFormData) => {
        try {
        await changePassword.mutateAsync(data);
        reset();
        toast.success('Mot de passe modifié', {description: 'Votre mot de passe a été mis à jour avec succès'});
        } catch (error: any) {
        const message = error?.response?.data?.message || 'Erreur lors de la modification du mot de passe';
        toast.error('Échec de la modification', { description: message });
        }
    };

    return (
        <form className="content_form" onSubmit={handleSubmit(onSubmit)} noValidate>
            
            <div className="settings_content">
                <div className="settings_section">

                    <FormHead title="Changer le mot de passe"/>

                    <PasswordInput
                        label="Mot de passe actuel"
                        placeholder="Entrez votre mot de passe actuel"
                        autoComplete="current-password"
                        error={errors.currentPassword?.message}
                        {...register('currentPassword')}
                    />

                    <PasswordInput
                        label="Nouveau mot de passe"
                        placeholder="Entrez votre nouveau mot de passe"
                        autoComplete="new-password"
                        error={errors.newPassword?.message}
                        {...register('newPassword')}
                    />

                    <PasswordInput
                        label="Confirmer le mot de passe"
                        placeholder="Confirmez votre nouveau mot de passe"
                        autoComplete="new-password"
                        error={errors.confirmPassword?.message}
                        {...register('confirmPassword')}
                    />

                    <div className="flex items_center gap_10">
                        <ShieldCheck size={14} className="text text_body text_warning"/>
                        <span className="text fs_sm text_warning"> Le mot de passe doit contenir : 8+ caractères, une majuscule, une minuscule et un chiffre </span>
                    </div>
                    
                </div>
            </div>

            <footer className="settings_footer">
                <span className="settings_footer_hint">
                    {isDirty ? 'Vous avez des modifications non enregistrées' : 'Tous les paramètres sont à jour'}
                </span>

                <SubmitButton
                    loading={changePassword.isPending}
                    disabled={!isDirty}
                    label="Changer le mot de passe"
                    loadingLabel=" mot de passe Modification..."
                    icon={<KeyRound size={18} />}
                />
            </footer>

        </form>
    );

}