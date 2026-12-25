
import { Link } from "react-router-dom"
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import type { Notification } from '@/types/notification';

interface Props {
    items: Notification[];
    unreadCount: number;
    onMarkAsRead: (id: string) => void;
    onMarkAllAsRead: () => void;
    onRemove: (id: string) => void;
    onClose: () => void;
}

const TYPE_COLOR: Record<string, string> = {
    'order:created': 'success',
    'order:updated': 'info',
    'stock:low': 'warning',
    'user:created': 'info',
};

export default function NotificationDropdown({ items, unreadCount, onMarkAsRead, onMarkAllAsRead, onRemove }: Props) {
    return (
        <div className="notif_dropdown" role="menu">

            <div className="notif_dropdown_head">
                <div className="flex items_center justify_center gap_12">
                    <Bell size={22} />
                    <div className="text fs_lg fw_semibold">Notifications</div>
                </div>
                {unreadCount > 0 && (
                    <button className="notif_action" onClick={onMarkAllAsRead} title="Tout marquer comme lu">
                        <CheckCheck size={20} />
                    </button>
                )}
            </div>

            {items.length === 0 ? (
                <div className="notif_empty">
                    <Bell size={28} />
                    <span>Aucune notification</span>
                </div>
            ) : (
                <ul className="notif_list">
                    {items.map((n) => (
                        <li key={n._id} className={`notif_item ${!n.is_read ? 'notif_item_unread' : ''}`} onClick={() => !n.is_read && onMarkAsRead(n._id)}>
                            
                            <span className={`notif_dot notif_dot_${ TYPE_COLOR[n.type] || 'info'}`}/>
                            
                            <div className="notif_item_body">
                                <div className="text fs_sm"> {n.title} </div>
                                <div className="text fs_sm"> {n.message} </div>
                                <div className="text fs_xs">
                                    {new Date(n.createdAt).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'})}
                                </div>
                            </div>

                            <button className="notif_item_remove" onClick={(e) => {e.stopPropagation(); onRemove(n._id);}} title="Supprimer">
                                <Trash2 size={14} />
                            </button>

                        </li>
                    ))}
                </ul>
            )}
            
            <div className="footer_notif">
                <Link to={""} className="">
                    Voir tous notifications
                </Link>
            </div>
        </div>
    );
}