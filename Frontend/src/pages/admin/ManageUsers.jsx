import { useEffect, useState } from "react";
import api from "../../services/Api";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users");

      setUsers(response.data.users || []);
    } catch (error) {
      console.error("Fetch users error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to fetch users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Update user account status
  const handleStatusChange = async (id, isActive) => {
    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const response = await api.patch(`/users/${id}/status`, {
        isActive,
      });

      setUsers((prev) =>
        prev.map((user) =>
          user._id === id ? response.data.user : user
        )
      );

      setSuccess(
        `User account ${
          isActive ? "activated" : "deactivated"
        } successfully.`
      );
    } catch (error) {
      console.error("Update user status error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to update user status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete user
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user? This action cannot be undone."
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await api.delete(`/users/${id}`);

      setUsers((prev) =>
        prev.filter((user) => user._id !== id)
      );

      setSuccess("User deleted successfully.");
    } catch (error) {
      console.error("Delete user error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to delete user."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Search users
  const filteredUsers = users.filter((user) => {
    const query = searchQuery.toLowerCase().trim();

    if (!query) return true;

    return (
      user.name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.role?.toLowerCase().includes(query)
    );
  });

  // Statistics
  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => user.isActive !== false
  ).length;

  const inactiveUsers = users.filter(
    (user) => user.isActive === false
  ).length;

  const adminUsers = users.filter(
    (user) => user.role === "admin"
  ).length;

  return (
    <main className="min-h-screen w-full bg-[#f6f3ee] px-4 py-8 sm:px-7 lg:px-10 xl:px-14 dark:bg-[#101522]">
      <div className="mx-auto w-full max-w-[1800px]">

        {/* Header */}
        <div className="mb-9 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-violet-600">
              Store Management
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-[#25232b] sm:text-4xl dark:text-white">
              Manage Users
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Manage customer accounts, monitor account activity, and control access.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="w-fit rounded-xl border border-[#e5ded3] bg-white/80 px-5 py-3 text-sm font-bold text-gray-600 transition hover:border-violet-300 hover:text-violet-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900/70 dark:text-gray-300"
          >
            ↻ Refresh Users
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              className="text-lg font-bold"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-300">
            <span>✓ {success}</span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              className="text-lg font-bold"
            >
              ×
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          {/* Total Users */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Users
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-xl dark:bg-violet-950/40">
                👥
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-gray-800 dark:text-white">
              {totalUsers}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Registered store accounts
            </p>
          </div>

          {/* Active Users */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Active Users
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-xl dark:bg-green-950/40">
                ✓
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-green-600">
              {activeUsers}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Currently active accounts
            </p>
          </div>

          {/* Inactive Users */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Inactive Users
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-xl dark:bg-orange-950/40">
                ⏸
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-orange-500">
              {inactiveUsers}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Deactivated accounts
            </p>
          </div>

          {/* Admin Users */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Admin Accounts
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl dark:bg-blue-950/40">
                🛡️
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-blue-600">
              {adminUsers}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Accounts with admin access
            </p>
          </div>
        </div>

        {/* Users Table */}
        <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">

          <div className="mb-7 flex flex-col justify-between gap-5 border-b border-[#eee9e1] pb-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                User Directory
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                View customer details and manage account permissions.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
              <div className="relative w-full lg:w-[320px]">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  ⌕
                </span>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, or role..."
                  className="w-full rounded-xl border border-[#e5ded3] bg-white/80 py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-violet-900/30"
                />
              </div>

              <span className="flex items-center justify-center rounded-xl bg-violet-50 px-4 py-3 text-sm font-bold text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                {filteredUsers.length} Users
              </span>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center">
              <div className="mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Loading users...
              </p>
            </div>
          ) : error && users.length === 0 ? (
            <div className="flex min-h-[200px] items-center justify-center text-sm text-gray-500 dark:text-gray-400">
              Unable to display users.
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e8e2d9] bg-[#faf8f4] p-8 text-center dark:border-slate-700 dark:bg-slate-950/40">
              <div className="mb-4 text-5xl">👥</div>

              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200">
                {searchQuery
                  ? "No Matching Users"
                  : "No Users Found"}
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                {searchQuery
                  ? "Try searching with another name, email, or role."
                  : "Registered users will appear here."}
              </p>

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#eee9e1] dark:border-slate-700">
              <table className="w-full min-w-[950px] text-left">

                <thead className="bg-[#f7f4ef] dark:bg-slate-800/80">
                  <tr>
                    {[
                      "User",
                      "Email Address",
                      "Role",
                      "Account Status",
                      "Actions",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="whitespace-nowrap px-5 py-5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#eee9e1] dark:divide-slate-800">
                  {filteredUsers.map((user) => {
                    const isActive = user.isActive !== false;

                    return (
                      <tr
                        key={user._id}
                        className="transition hover:bg-violet-50/40 dark:hover:bg-slate-800/40"
                      >
                        {/* User */}
                        <td className="px-5 py-5">
                          <div className="flex min-w-[200px] items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-purple-200 text-lg font-bold uppercase text-violet-700 dark:from-violet-950 dark:to-slate-800 dark:text-violet-300">
                              {user.name?.charAt(0) || "U"}
                            </div>

                            <div>
                              <p className="font-bold text-gray-800 dark:text-white">
                                {user.name || "Unknown User"}
                              </p>

                              <p className="mt-1 text-xs text-gray-400">
                                Customer account
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="px-5 py-5">
                          <span className="text-sm text-gray-600 dark:text-gray-300">
                            {user.email || "No email available"}
                          </span>
                        </td>

                        {/* Role */}
                        <td className="px-5 py-5">
                          <span
                            className={`rounded-full border px-3 py-1.5 text-xs font-bold capitalize ${
                              user.role === "admin"
                                ? "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/50 dark:bg-violet-950/40 dark:text-violet-300"
                                : "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300"
                            }`}
                          >
                            {user.role || "user"}
                          </span>
                        </td>

                        {/* Account Status */}
                        <td className="px-5 py-5">
                          <div className="flex flex-col items-start gap-2">
                            <span
                              className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                                isActive
                                  ? "border-green-200 bg-green-50 text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400"
                                  : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400"
                              }`}
                            >
                              {isActive ? "● Active" : "● Inactive"}
                            </span>

                            <select
                              value={isActive ? "active" : "inactive"}
                              disabled={
                                updatingId === user._id ||
                                user.role === "admin"
                              }
                              onChange={(e) =>
                                handleStatusChange(
                                  user._id,
                                  e.target.value === "active"
                                )
                              }
                              className="w-[130px] rounded-lg border border-[#e5ded3] bg-white px-3 py-2 text-xs font-semibold text-gray-600 outline-none transition focus:border-violet-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300"
                            >
                              <option value="active">Active</option>
                              <option value="inactive">Inactive</option>
                            </select>

                            {updatingId === user._id && (
                              <span className="text-xs text-violet-600 dark:text-violet-400">
                                Updating...
                              </span>
                            )}

                            {user.role === "admin" && (
                              <span className="text-[11px] text-gray-400">
                                Admin status protected
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-5">
                          <button
                            type="button"
                            onClick={() => handleDelete(user._id)}
                            disabled={
                              deletingId === user._id ||
                              user.role === "admin"
                            }
                            className="rounded-lg border border-red-100 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
                          >
                            {deletingId === user._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          )}

          {!loading && !error && filteredUsers.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
              <p>
                Showing {filteredUsers.length} of {totalUsers} users
              </p>

              <p>
                User Account Management
              </p>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}