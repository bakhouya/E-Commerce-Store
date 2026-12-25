


import { Outlet } from "react-router-dom";
import AdminHeader from "@/components/layouts/admin-layout/AdminHeader";
import AdminSidebar from "@/components/layouts/admin-layout/AdminSidebar";
import AdminFooter from "@/components/layouts/admin-layout/AdminFooter";

export default function AdminLayout() {
  return (
     <div className="admin_layout">
      <AdminSidebar />
      <div className="admin_layout_body">
        <AdminHeader />
        <main className="admin_main">
          <Outlet />
        </main>
        <AdminFooter />
      </div>
    </div>
  );
}
