import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/Api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    pendingOrders: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard");

      console.log("Dashboard Data:", response.data);

      setStats(response.data.stats);
    } catch (err) {
      console.error("Dashboard Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to fetch dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const dashboardStats = [
    {
      title: "Total Products",
      value: Number(stats.totalProducts || 0).toLocaleString("en-IN"),
      icon: "▦",
      description: "Products in your store",
    },
    {
      title: "Total Orders",
      value: Number(stats.totalOrders || 0).toLocaleString("en-IN"),
      icon: "▤",
      description: "Orders received",
    },
    {
      title: "Total Customers",
      value: Number(stats.totalUsers || 0).toLocaleString("en-IN"),
      icon: "♙",
      description: "Registered customers",
    },
    {
      title: "Pending Orders",
      value: Number(stats.pendingOrders || 0).toLocaleString("en-IN"),
      icon: "◷",
      description: "Orders awaiting processing",
    },
    {
      title: "Total Revenue",
      value: `₹${Number(stats.totalRevenue || 0).toLocaleString("en-IN")}`,
      icon: "₹",
      description: "Revenue recorded by your store",
    },
  ];

  const quickLinks = [
    {
      title: "Manage Products",
      description: "Add, edit and organize your products.",
      path: "/admin/products",
      icon: "▦",
    },
    {
      title: "Manage Categories",
      description: "Organize your store categories.",
      path: "/admin/categories",
      icon: "▧",
    },
    {
      title: "Manage Orders",
      description: "View orders and update their status.",
      path: "/admin/orders",
      icon: "▤",
    },
    {
      title: "Manage Users",
      description: "View and manage customer accounts.",
      path: "/admin/users",
      icon: "♙",
    },
  ];

  return (
    <main className="min-h-screen w-full bg-[#f6f3ee] px-4 py-8 sm:px-7 lg:px-10 xl:px-14 dark:bg-[#101522]">
      <div className="mx-auto w-full max-w-[1800px]">

        {/* Dashboard Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-violet-600 dark:text-violet-400">
              Store Administration
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl dark:text-white">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-stone-500 sm:text-base dark:text-slate-400">
              Welcome to your store management panel. Here's an overview of your store.
            </p>
          </div>

          <button
            onClick={fetchDashboardStats}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-2xl border border-white/80 bg-white/70 px-5 py-3 text-sm font-semibold text-stone-700 shadow-[6px_6px_16px_rgba(120,110,90,0.10),-5px_-5px_14px_rgba(255,255,255,0.8)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 sm:self-center dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span className={loading ? "animate-spin" : ""}>↻</span>
            {loading ? "Refreshing..." : "Refresh Dashboard"}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="rounded-[2rem] border border-white/70 bg-white/60 p-12 text-center shadow-[10px_10px_30px_rgba(120,110,90,0.08),-8px_-8px_24px_rgba(255,255,255,0.8)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-800/60">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

            <p className="mt-4 text-sm font-medium text-stone-500 dark:text-slate-400">
              Loading dashboard statistics...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50/80 p-5 text-sm text-red-700 shadow-sm dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p>{error}</p>

              <button
                onClick={fetchDashboardStats}
                className="rounded-xl bg-red-100 px-4 py-2 font-semibold text-red-700 transition hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300 dark:hover:bg-red-900/70"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Statistics */}
        {!loading && !error && (
          <>
            <section>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-stone-900 dark:text-white">
                    Store Overview
                  </h2>

                  <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
                    Your store's key performance numbers.
                  </p>
                </div>

                <span className="rounded-full border border-violet-100 bg-violet-50/80 px-4 py-2 text-xs font-semibold text-violet-700 dark:border-violet-900/50 dark:bg-violet-950/40 dark:text-violet-300">
                  Live Statistics
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
                {dashboardStats.map((stat, index) => (
                  <div
                    key={stat.title}
                    className="group relative overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/65 p-6 shadow-[9px_9px_24px_rgba(120,110,90,0.09),-7px_-7px_20px_rgba(255,255,255,0.9)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:shadow-[12px_12px_28px_rgba(120,110,90,0.13),-8px_-8px_22px_rgba(255,255,255,0.9)] dark:border-slate-700/70 dark:bg-slate-800/65 dark:shadow-[8px_8px_24px_rgba(0,0,0,0.2)]"
                  >
                    <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-violet-100/60 blur-2xl transition group-hover:bg-violet-200/70 dark:bg-violet-900/20" />

                    <div className="relative flex items-center justify-between">
                      <p className="text-sm font-semibold text-stone-500 dark:text-slate-400">
                        {stat.title}
                      </p>

                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-100 bg-gradient-to-br from-white to-violet-50 text-xl font-bold text-violet-600 shadow-[inset_2px_2px_5px_rgba(255,255,255,0.9),4px_4px_10px_rgba(139,92,246,0.08)] dark:border-violet-900/50 dark:from-slate-700 dark:to-violet-950/40 dark:text-violet-300">
                        {stat.icon}
                      </div>
                    </div>

                    <h3 className="relative mt-6 break-words text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl dark:text-white">
                      {stat.value}
                    </h3>

                    <p className="relative mt-2 text-xs text-stone-400 dark:text-slate-500">
                      {stat.description}
                    </p>

                    <div className="absolute bottom-0 left-6 right-6 h-[3px] rounded-full bg-gradient-to-r from-violet-300 via-violet-500 to-transparent opacity-70" />
                  </div>
                ))}
              </div>
            </section>

            {/* Quick Management */}
            <section className="mt-12">
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-violet-600 dark:text-violet-400">
                  Manage Your Store
                </p>

                <h2 className="mt-2 text-2xl font-bold text-stone-900 dark:text-white">
                  Quick Management
                </h2>

                <p className="mt-2 text-sm text-stone-500 dark:text-slate-400">
                  Access your store management sections from one place.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {quickLinks.map((item) => (
                  <Link
                    key={item.title}
                    to={item.path}
                    className="group relative overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/65 p-6 shadow-[9px_9px_24px_rgba(120,110,90,0.09),-7px_-7px_20px_rgba(255,255,255,0.9)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-[12px_12px_28px_rgba(120,110,90,0.13),-8px_-8px_22px_rgba(255,255,255,0.9)] dark:border-slate-700/70 dark:bg-slate-800/65 dark:hover:border-violet-800"
                  >
                    <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-100/50 blur-3xl transition group-hover:bg-violet-200/70 dark:bg-violet-900/20" />

                    <div className="relative flex items-center justify-between">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-100 bg-gradient-to-br from-white to-violet-50 text-2xl font-bold text-violet-600 shadow-[inset_2px_2px_5px_rgba(255,255,255,0.9),4px_4px_10px_rgba(139,92,246,0.08)] dark:border-violet-900/50 dark:from-slate-700 dark:to-violet-950/40 dark:text-violet-300">
                        {item.icon}
                      </div>

                      <span className="text-xl text-violet-400 transition duration-300 group-hover:translate-x-1 group-hover:text-violet-600 dark:text-violet-300">
                        →
                      </span>
                    </div>

                    <h3 className="relative mt-6 text-lg font-bold text-stone-900 dark:text-white">
                      {item.title}
                    </h3>

                    <p className="relative mt-2 text-sm leading-6 text-stone-500 dark:text-slate-400">
                      {item.description}
                    </p>

                    <div className="relative mt-5 inline-flex items-center gap-2 text-sm font-bold text-violet-600 transition group-hover:gap-3 dark:text-violet-400">
                      Open section <span>→</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}

        {/* Dashboard Footer */}
        <div className="mt-12 rounded-[1.75rem] border border-white/70 bg-white/45 px-6 py-5 text-center backdrop-blur-xl dark:border-slate-700/70 dark:bg-slate-800/40">
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Shopify Admin Panel · Store Management
          </p>
        </div>
      </div>
    </main>
  );
}