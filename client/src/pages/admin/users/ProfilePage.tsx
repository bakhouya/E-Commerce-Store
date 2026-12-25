

import { useState } from 'react';
import { useZodForm } from '@/hooks/useZodForm';
import {updateProfileSchema, type UpdateProfileFormData } from '@/schemas/profile.schema';
import { useAppStore } from '@/store/useAppStore';
import ProfileTabs, { type ProfileTabKey } from '@/pages/admin/profile/ProfileTabs';
import ProfileForm from '@/pages/admin/profile/ProfileForm';
import ChangePasswordForm from '@/pages/admin/profile/ChangePasswordForm';
import HeaderFormPage from "@/components/ui/HeaderFormPage" ;
import AdminPage from "@/components/ui/AdminPage" ;
import CardPage from "@/components/ui/CardPage" ;

export default function ProfilePage() {

    const user = useAppStore((s) => s.user);
    const [tab, setTab] = useState<ProfileTabKey>('profile');

    const { register, handleSubmit, formState: { errors, isDirty }, reset, getValues } = useZodForm<UpdateProfileFormData>(updateProfileSchema, {
        defaultValues: {
            username: user?.username ?? '',
            full_name: user?.full_name ?? '',
            phone: user?.phone ?? '',
            email: user?.email ?? '',
        },
    });

    return (
        <AdminPage>
        
            <HeaderFormPage
                title="Mon profil"
                description="Gérez vos informations personnelles et votre mot de passe"
            />


            <CardPage>

                <ProfileTabs tab={tab} onChange={setTab} />

                {tab === 'profile' && (<ProfileForm register={register} errors={errors} isDirty={isDirty} reset={reset} getValues={getValues}/>)}
                {tab === 'password' && <ChangePasswordForm />}

            </CardPage>
            
        </AdminPage>
    );

}