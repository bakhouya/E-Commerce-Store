import { useState, useRef, useEffect } from 'react';
import { Menu, LogOut, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { useSidebarStore } from '@/hooks/includes/useSidebar';
import { useClickOutside } from '@/hooks/includes/useClickOutside';
import { useNotifications } from '@/hooks/includes/useNotifications';
import { ROUTES } from '@/routes/adminPath';
import UserDropdown from './UserDropdown';
import NotificationDropdown from './NotificationDropdown';

export default function AdminHeader() {

    const user = useAppStore((s) => s.user);
    const reset = useAppStore((s) => s.reset);
    const toggleMobile = useSidebarStore((s) => s.toggleMobile);
    const navigate = useNavigate();

    const [open, setOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const notifRef = useRef<HTMLDivElement>(null);

    useClickOutside(menuRef, () => setOpen(false), open);
    useClickOutside(notifRef, () => setNotifOpen(false), notifOpen);

    useEffect(() => {
        if (!open && !notifOpen) return;
        const onKey = (e: KeyboardEvent) => {
          if (e.key === 'Escape') {
            setOpen(false);
            setNotifOpen(false);
          }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, notifOpen]);

    const { notifications, unreadCount, markAsRead, markAllAsRead, remove } = useNotifications({ page: 1, limit: 20 });

    const handleLogout = () => {
        setOpen(false);
        reset();
        navigate(ROUTES.LOGIN, { replace: true });
    };

    return (
      <header className="admin_header">

        <button className="admin_header_menu" onClick={toggleMobile} aria-label="Ouvrir le menu">
          <Menu size={22} />
        </button>

        <div className="admin_header_actions">
          
          <div className="admin_header_notif" ref={notifRef}>

              <button
                  className="avatar avatar_md radius_large bg_hover"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setOpen(false);
                  }}
                  aria-expanded={notifOpen}
                  aria-haspopup="menu"
                  aria-label="Notifications">
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="notif_badge">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
              </button>

              {notifOpen && (
                  <NotificationDropdown items={notifications} unreadCount={unreadCount} onMarkAsRead={markAsRead} onMarkAllAsRead={markAllAsRead} onRemove={remove} onClose={() => setNotifOpen(false)}/>
              )}

          </div>
          <div className="admin_header_user" ref={menuRef}>
            <button className="avatar avatar_md radius_large bg_primary text_white" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="menu">
              <span className=""> {(user?.full_name || user?.username || '?').charAt(0).toUpperCase()} </span>
            </button>

            {open && (
              <UserDropdown user={user} onClose={() => setOpen(false)} onLogout={handleLogout}/>
            )}
          </div>

        </div>

      </header>
    );

}