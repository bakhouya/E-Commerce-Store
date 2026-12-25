

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { useCan } from '@/hooks/usePermissions';
import { ROUTES } from './adminPath';

interface ProtectedPermissionRouteProps {
  permission: string;
}

const ProtectedPermissionRoute = ({permission}: ProtectedPermissionRouteProps) => {
    
    const user = useAppStore((s) => s.user);
    const can = useCan();
    const location = useLocation();

    if (!user) {
        return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
    }

    if (!can(permission)) {
        return <Navigate to={ROUTES.ADMIN} replace />;
    }
    return <Outlet />;

};

export default ProtectedPermissionRoute;