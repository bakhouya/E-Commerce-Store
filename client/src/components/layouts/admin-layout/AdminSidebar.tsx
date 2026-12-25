

import { useMemo, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, X, ShoppingBag } from 'lucide-react';
import { adminNav } from '@/config/nav.config';
import { useAppStore } from '@/store/useAppStore';
import { useSidebarStore } from '@/hooks/includes/useSidebar';
import { useCan } from '@/hooks/usePermissions';
import { useSettingsStore } from '@/store/useSettingsStore';
import { ROUTES } from '@/routes/adminPath';
import { SidebarResizer } from './SidebarResizer';


interface SidebarLinkProps {
  to: string;
  icon: React.ComponentType<{ size?: number }>;
  label: string;
  collapsed: boolean;
  activeRoute: string | undefined;
}

const SidebarLink = ({ to, icon: Icon, label, collapsed, activeRoute}: SidebarLinkProps) => {
  const isActive = activeRoute === to;

  return (
    <NavLink
      to={to}
      className={`sidebar_link ${isActive ? 'sidebar_link_active' : ''}`}
      title={collapsed ? label : undefined}>
      <Icon size={19} className="text text_body text_white"/>
      <span className="sidebar_link_label text text_body fs_base text_white">{label}</span>
    </NavLink>
  );
};


export default function AdminSidebar() {

    const user = useAppStore((s) => s.user);
    const can = useCan();
    const settings = useSettingsStore((s) => s.settings);
    const { collapsed, mobileOpen, width, toggleCollapsed, setMobileOpen } = useSidebarStore();
    const location = useLocation();

    useEffect(() => { setMobileOpen(false); }, [location.pathname, setMobileOpen]);

    const sections = useMemo(() => {
        if (!user) return [];
        return adminNav.map((sec) => ({ ...sec, items: sec.items.filter((it) => can(it.permission)) })).filter((sec) => sec.items.length > 0);
    }, [user, can]);

    const activeRoute = useMemo(() => {
        const allRoutes = sections.flatMap((s) => s.items.map((i) => i.to));
        const matches = allRoutes.filter((r) => location.pathname === r || location.pathname.startsWith(r + '/')).sort((a, b) => b.length - a.length);
        return matches[0];
    }, [location.pathname, sections]);

    return (
        <>
        {mobileOpen && ( <div className="sidebar_overlay" onClick={() => setMobileOpen(false)} /> )}

        <aside className={`admin_sidebar ${collapsed ? 'is_collapsed' : ''} ${mobileOpen ? 'is_mobile_open' : ''}`} style={{ width: collapsed ? undefined : width }}>
            <div className="sidebar_brand">
                <div className="sidebar_brand_logo">
                    {settings?.branding?.logo ? (
                        <>
                            {!collapsed ? (
                                <img src={settings.branding.logo} alt={settings.title} />
                            ) : (
                                <img className="favicon" src={settings.branding.favicon} alt={settings.title} />
                            )}
                        </>
                    ) : (
                        <ShoppingBag size={22} />
                    )}
                </div>
                <button className="sidebar_close_mobile" onClick={() => setMobileOpen(false)} aria-label="Fermer le menu">
                    <X size={20} />
                </button>
            </div>

            <nav className="sidebar_nav">
            {sections.map((section, i) => (
                <div className="sidebar_section" key={section.title ?? `section-${i}`}>
                {section.title && (
                    <span className="sidebar_section_title">{section.title}</span>
                )}
                <ul className="sidebar_list">
                    {section.items.map((item, idx) => (
                    <li key={`${item.to}-${idx}`}>
                        <SidebarLink
                        to={item.to}
                        icon={item.icon}
                        label={item.label}
                        collapsed={collapsed}
                        activeRoute={activeRoute}
                        />
                    </li>
                    ))}
                </ul>
                </div>
            ))}
            </nav>

            <button className="sidebar_toggle text_white" onClick={toggleCollapsed} aria-label={collapsed ? 'Développer' : 'Réduire'}>
                {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
                <span>{collapsed ? 'Développer' : 'Réduire'}</span>
            </button>

        </aside>

        <SidebarResizer disabled={collapsed || mobileOpen} />
        </>
    );

}