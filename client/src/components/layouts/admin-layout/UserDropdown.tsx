

import { NavLink } from 'react-router-dom';
import { UserRound, Settings, KeyRound, Store, LogOut } from 'lucide-react';
import { ROUTES } from '@/routes/adminPath';
import type { User } from '@/types/user';

interface UserDropdownProps {
  user: User | null;
  onClose: () => void;
  onLogout: () => void;
}
interface DropdownItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ size?: number }>;
  permission?: string;
}
const items: DropdownItem[] = [
  { label: 'Mon profil', to: ROUTES.ADMIN_PROFILE, icon: UserRound },
  { label: 'Paramètres', to: ROUTES.ADMIN_SETTINGS, icon: Settings, permission: 'settings:update' },
  { label: 'Changer le mot de passe', to: ROUTES.ADMIN_CHANGE_PASSWORD, icon: KeyRound },
  { label: 'Boutique', to: ROUTES.HOME, icon: Store },
];

export default function UserDropdown({ user, onClose, onLogout }: UserDropdownProps) {

    const can = (p?: string) => !p || user?.is_superuser || user?.permissions?.includes(p);
    const visible = items.filter((it) => can(it.permission));

    return (
        <div className="user_dropdown" role="menu">

        <div className="user_dropdown_head">
            <span className="avatar avatar_md radius_large bg_primary text_white">
                {(user?.full_name || user?.username || '?').charAt(0).toUpperCase()}
            </span>
            <div className="user_dropdown_meta">
                <div className="text fs_sm fw_semibold">{user?.full_name || user?.username}</div>
                <small className="text fs_sm">{user?.email || '—'}</small>
            </div>
        </div>

        <ul className="user_dropdown_list">
            {visible.map(({ label, to, icon: Icon }) => (
            <li key={to}>
                <NavLink to={to} className="user_dropdown_item" onClick={onClose} role="menuitem">
                    <Icon size={17} />
                    <span className="text text_body fs_sm">{label}</span>
                </NavLink>
            </li>
            ))}
        </ul>


        <div className="user_dropdown_divider" />
            <button className="user_dropdown_item user_dropdown_item_danger" onClick={onLogout} role="menuitem">
                <LogOut size={17} />
                <span>Se déconnecter</span>
            </button>
        </div>

    );

}