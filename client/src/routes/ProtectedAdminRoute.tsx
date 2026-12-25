

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';  
import { ROUTES } from './adminPath';
import Loading  from '@/components/ui/Loading';

export const ProtectedAdminRoute = () => {

  const user = useAppStore((s) => s.user);
  const accessToken = useAppStore((s) => s.accessToken);
  const isHydrated = useAppStore((s) => s.isHydrated);
  const location = useLocation();

  if (!isHydrated) return <Loading />;

  if (accessToken && !user) return <Loading />;

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  return <Outlet />;
  
};
export default ProtectedAdminRoute;