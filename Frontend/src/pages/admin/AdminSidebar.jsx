import { NavLink } from "react-router-dom";

const links = [
  { name: "Dashboard", path: "/admin/dashboard", icon: "📊" },
  { name: "Products", path: "/admin/products", icon: "📦" },
  { name: "Categories", path: "/admin/categories", icon: "🗂️" },
  { name: "Orders", path: "/admin/orders", icon: "🛒" },
  { name: "Users", path: "/admin/users", icon: "👥" },
  { name: "Coupons", path: "/admin/coupons", icon: "🎟️" },
  { name: "Inventory", path: "/admin/inventory", icon: "📋" },
  { name: "Reviews", path: "/admin/reviews", icon: "⭐" },
];

export default function AdminSidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-stone-900 text-white md:block">

      <div className="border-b border-stone-700 p-6">
        <h1 className="text-2xl font-bold">
          Store Admin
        </h1>

        <p className="mt-1 text-sm text-stone-400">
          Management Panel
        </p>
      </div>

      <nav className="mt-6 space-y-2 px-4">

        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                isActive
                  ? "bg-violet-700 text-white"
                  : "text-stone-300 hover:bg-stone-800"
              }`
            }
          >
            <span>{link.icon}</span>
            <span>{link.name}</span>
          </NavLink>
        ))}

      </nav>
    </aside>
  );
}