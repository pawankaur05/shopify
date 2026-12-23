import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminNavbar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-4 md:px-10">
      <div>
        <h2 className="font-semibold text-stone-900">
          Admin Panel
        </h2>

        <p className="text-sm text-stone-500">
          Manage your online store
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="text-sm font-medium text-stone-600 hover:text-violet-700"
        >
          Visit Store
        </Link>

        <button
          onClick={handleLogout}
          className="rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    </header>
  );
}