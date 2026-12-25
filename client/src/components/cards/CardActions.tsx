

import type { ReactNode } from 'react';

interface CardAction {
  icon: ReactNode;
  onClick: () => void;
  title?: string;
  variant?: 'default' | 'danger';
}
interface CardActionsProps {
  status?: ReactNode;     
  actions: CardAction[];
}

export function CardActions({ status, actions }: CardActionsProps) {
    return (
        <div className="flex_card_actions">
            {status}               
            {actions.map((action, i) => (
                <button
                    key={i}
                    type="button"
                    className={`btn btn_icon btn_sm radius_large ${ action.variant === 'danger' ? 'bg_danger border_danger' : 'bg_hover border_hover'}`}
                    onClick={action.onClick}
                    title={action.title}>
                    {action.icon}
                </button>
            ))}
        </div>
    );
}