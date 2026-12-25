


import {createBrowserRouter, Navigate} from "react-router-dom";
import ProtectedAdminRoute from './ProtectedAdminRoute';
import ProtectedPermissionRoute from './ProtectedPermissionRoute';
import GuestRoute from './GuestRoute';
import { ROUTES } from './adminPath';

import AdminLayout from "../masters/AdminLayout";
import LoginPage from "@/pages/auth/LoginPage";
import SettingsPage from '@/pages/admin/SettingsPage'
import ProfilePage from '@/pages/admin/users/ProfilePage'
import CategoriesPage from '@/pages/admin/categories/CategoriesPage'
import ServicesPage from '@/pages/admin/services/ServicesPage'
// import PublicLayout from "../masters/PublicLayout";
// import HomePage from "../pages/public/Home";


export const router = createBrowserRouter([

      // {
      //   element: <PublicLayout />,
      //   children: [
      //     {index: true, element: <HomePage />},
      //   ],
      // },
      
      {
        path: ROUTES.ADMIN, element: <ProtectedAdminRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {index: true, element: <div> Dashbord </div>},
              { path: ROUTES.ADMIN_PROFILE, element: <ProfilePage /> },

              {
                element: <ProtectedPermissionRoute permission="settings:update" />,
                children: [{ path: ROUTES.ADMIN_SETTINGS, element: <SettingsPage /> }],
              },

              {
                element: <ProtectedPermissionRoute permission="category:read" />,
                children: [{ path: ROUTES.ADMIN_CATEGORIES, element: <CategoriesPage /> }],
              },

              {
                element: <ProtectedPermissionRoute permission="service:read" />,
                children: [{ path: 'services', element: <ServicesPage /> }],
              },


            ],
          },
        ],
      },

      {
        element: <GuestRoute />,
        children: [
            { path: ROUTES.LOGIN, element: <LoginPage /> },
          ],
      },

      {path: "*", element: <Navigate to="/" replace />},


]);
