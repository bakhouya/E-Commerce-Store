

import type { LucideIcon } from 'lucide-react';
import { PackageOpen } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
    icon?: LucideIcon;
    title?: string;
    description?: string;
    action?: ReactNode;
    size?: 'sm' | 'md' | 'lg';
}
export function EmptyState({ icon: Icon = PackageOpen, title = 'Aucun résultat', description = 'Aucun élément à afficher pour le moment.', action, size = 'md' }: EmptyStateProps) {
    return (
        <div className={`empty_state empty_state_${size}`}>
        <div className="empty_state_icon">
            <Icon size={size === 'lg' ? 48 : size === 'md' ? 36 : 28} />
        </div>

        <h3 className="text fs_xl fw_semibold">{title}</h3>
        {description && (
            <p className="text fs_sm text_muted">{description}</p>
        )}

        {action && <div className="empty_state_action">{action}</div>}
        </div>
    );
}