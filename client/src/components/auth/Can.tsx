

import type { ReactNode } from 'react';
import { usePermission, usePermissions } from '@/hooks/usePermissions';

interface CanProps {
  permission?: string;
  permissions?: string[];
  mode?: 'any' | 'all';
  fallback?: ReactNode;
  children: ReactNode;
}

export const Can = ({ permission, permissions, mode = 'all', fallback = null, children }: CanProps) => {
  const single = permission ? usePermission(permission) : true;
  const multi = permissions ? usePermissions(permissions, mode) : true;

  return single && multi ? <>{children}</> : <>{fallback}</>;
};



{/* <Can permission="product:create">
  <button className="btn btn_primary">Ajouter un produit</button>
</Can> */}