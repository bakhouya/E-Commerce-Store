import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, ShoppingBag, UserRound } from 'lucide-react';
import { useZodForm } from '@/hooks/useZodForm';
import { loginSchema, type LoginFormData } from '@/schemas/auth.schema';
import { TextInput, PasswordInput } from '@/components/forms';
import Loading  from '@/components/ui/Loading';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useLogin } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/adminPath';

export default function LoginPage() {
    const settings = useSettingsStore((s) => s.settings);
    const navigate = useNavigate();
    const location = useLocation();
    const login = useLogin();

    const { register, handleSubmit, formState: { errors } } = useZodForm<LoginFormData>(loginSchema, {
        defaultValues: { username: '', password: '', remember: true },
    });

    const onSubmit = (data: LoginFormData) => {
        login.mutate(data, {
            onSuccess: () => {
                const from = (location.state as { from?: Location })?.from ;
                setTimeout(() => {
                    navigate(from?.pathname || ROUTES.ADMIN, { replace: true });
                }, 400);
            },
        });
    };

    return (
        <main className="login_page">

            {login.isPending && <Loading/>}

            <div className="login_container">
                <aside className="login_brand">
                <div className="logo_brand">
                    {settings?.branding?.logo ? (
                    <img src={settings.branding.logo} alt={settings.title || 'Logo'} />
                    ) : (
                    <div className="login_logo"><ShoppingBag size={25} /></div>
                    )}
                </div>
                <div className="login_brand_content">
                    <h2 className="text fs_4xl fw_bold text_white">
                    Gérez votre boutique en toute <span className="text_primary">confiance</span>
                    </h2>
                    <p className="text text_body text_white my_start_25">
                    Tout ce qu'il faut pour piloter vos produits, commandes, clients et opérations — réuni dans une seule plateforme simple et puissante
                    </p>
                </div>
                </aside>

                <section className="login_form_section">
                    <div className="login_form_wrapper">
                        <div className="login_heading">
                            <h2 className="text ts_xl fw_bold">Bon retour</h2>
                            <p className="text text_body">
                                Entrez vos identifiants pour accéder à votre tableau de bord
                            </p>
                        </div>

                        <form className="login_form" onSubmit={handleSubmit(onSubmit)} noValidate>
                        <TextInput
                            label="Nom d'utilisateur"
                            icon={UserRound}
                            placeholder="Entrez votre nom d'utilisateur"
                            autoComplete="username"
                            disabled={login.isPending}
                            error={errors.username?.message}
                            {...register('username')}
                        />
                        <PasswordInput
                            label="Mot de passe"
                            placeholder="Entrez votre mot de passe"
                            autoComplete="current-password"
                            disabled={login.isPending}
                            error={errors.password?.message}
                            {...register('password')}
                        />

                        {login.isError && (
                            <span className="text fs_sm text_danger">
                            Identifiants invalides. Veuillez réessayer.
                            </span>
                        )}

                        <div className="login_options">
                            <label className="remember_label">
                            <input type="checkbox" {...register('remember')} />
                            <span className="custom_checkbox" />
                            <span className="text text_body">Se souvenir de moi</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            className="btn btn_primary btn_lg btn_glow radius_large"
                            disabled={login.isPending}>
                            <span>{login.isPending ? 'Connexion...' : 'Se connecter'}</span>
                            {!login.isPending && <ArrowRight size={18} />}
                        </button>
                        </form>
                    </div>
                </section>
            </div>

        </main>
    );

}