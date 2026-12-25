

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { ROUTES } from './adminPath';


const GuestRoute = () => {
  const user = useAppStore((s) => s.user);
  const isHydrated = useAppStore((s) => s.isHydrated);
  const accessToken = useAppStore((s) => s.accessToken);
  const location = useLocation();

  if (!isHydrated) return null;

  if (accessToken && !user) return null;
  if (user) {
    const from = (location.state as { from?: Location })?.from;
    return <Navigate to={from?.pathname || ROUTES.ADMIN} replace />;
  }
  return <Outlet />;

};

export default GuestRoute;