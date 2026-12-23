
import { Outlet } from "react-router-dom";

import AdminSidebar from "../pages/admin/AdminSidebar";
import AdminNavbar from "../pages/admin/AdminNavbar";

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* Sidebar */}
      <AdminSidebar />

      {/* Main content area */}
      <div className="flex flex-1 flex-col">

        {/* Top Navbar */}
        <AdminNavbar />

        {/* Admin pages appear here */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default AdminLayout;
