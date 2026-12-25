

import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
  icon?: ReactNode;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;

        return (
          <div key={i} className="breadcrumb_item">
            {item.to && !isLast ? (
              <Link to={item.to} className="breadcrumb_link">
                {item.icon && <div className="breadcrumb_icon">{item.icon}</div>}
                <div>{item.label}</div>
              </Link>
            ) : (
              <span  className={`breadcrumb_current ${isLast ? 'is_last' : ''}`}>
                {item.icon && <span className="breadcrumb_icon">{item.icon}</span>}
                <span>{item.label}</span>
              </span>
            )}

            {!isLast && (
              <span className="breadcrumb_sep" aria-hidden="true">
                <ChevronRight size={14} />
              </span>
            )}
          </div>
        );
      })}
    </nav>
  );
}