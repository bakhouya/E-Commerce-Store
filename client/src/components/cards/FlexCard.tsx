

import type { ReactNode } from 'react';

interface FlexCardProps {
  children: ReactNode;
  onClick?: () => void;
}

export function FlexCard({ children, onClick }: FlexCardProps) {
  return (
    <div className={`flex_card ${onClick ? 'flex_card_clickable' : ''}`} onClick={onClick}>
      {children}
    </div>
  );
}