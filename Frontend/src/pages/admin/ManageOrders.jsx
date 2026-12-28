import { useEffect, useState } from "react";
import api from "../../services/Api";

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders/admin/all");

      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Fetch orders error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to fetch orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Update order delivery status
  const handleStatusChange = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/orders/admin/${id}/status`,
        {
          orderStatus: newStatus,
        }
      );

      setOrders((prev) =>
        prev.map((order) =>
          order._id === id
            ? {
                ...order,
                orderStatus: response.data.order.orderStatus,
              }
            : order
        )
      );

      setSuccess("Order status updated successfully.");
    } catch (error) {
      console.error("Update status error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Mark COD payment as paid
  const handlePaymentStatusChange = async (id) => {
    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/orders/admin/${id}/payment`
      );

      setOrders((prev) =>
        prev.map((order) =>
          order._id === id
            ? {
                ...order,
                paymentStatus: response.data.order.paymentStatus,
              }
            : order
        )
      );

      setSuccess("COD payment marked as paid successfully.");
    } catch (error) {
      console.error("Update payment error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to update payment status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Order status badge colors
  const getStatusClass = (status) => {
    switch (status) {
      case "Placed":
        return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-400";

      case "Processing":
        return "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/50 dark:bg-orange-950/30 dark:text-orange-400";

      case "Shipped":
        return "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/50 dark:bg-violet-950/30 dark:text-violet-400";

      case "Delivered":
        return "border-green-200 bg-green-50 text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400";

      case "Cancelled":
        return "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400";

      default:
        return "border-gray-200 bg-gray-50 text-gray-600 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300";
    }
  };

  // Payment status badge colors
  const getPaymentStatusClass = (status) => {
    switch (status) {
      case "Paid":
        return "border-green-200 bg-green-50 text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400";

      case "Pending":
        return "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/50 dark:bg-orange-950/30 dark:text-orange-400";

      case "Failed":
        return "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400";

      case "Refunded":
        return "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/50 dark:bg-violet-950/30 dark:text-violet-400";

      default:
        return "border-gray-200 bg-gray-50 text-gray-600 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300";
    }
  };

  // Count orders by status
  const getStatusCount = (status) =>
    orders.filter((order) => order.orderStatus === status).length;

  // Calculate total order value excluding cancelled orders
  const totalRevenue = orders
    .filter((order) => order.orderStatus !== "Cancelled")
    .reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    );

  // Count paid orders
  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "Paid"
  ).length;

  // Count pending payments
  const pendingPayments = orders.filter(
    (order) => order.paymentStatus === "Pending"
  ).length;

  return (
    <main className="min-h-screen w-full bg-[#f6f3ee] px-4 py-8 sm:px-7 lg:px-10 xl:px-14 dark:bg-[#101522]">
      <div className="mx-auto w-full max-w-[1800px]">

        {/* Header */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-violet-600">
              Store Management
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-[#25232b] sm:text-4xl dark:text-white">
              Manage Orders
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Track customer orders, monitor deliveries, and manage payments.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="w-fit rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200/60 transition hover:-translate-y-0.5 hover:bg-violet-700 disabled:opacity-50 dark:shadow-none"
          >
            ↻ Refresh Orders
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

          {/* Total Orders */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Orders
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-xl dark:bg-violet-950/40">
                🛍️
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-gray-800 dark:text-white">
              {orders.length}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              All customer orders
            </p>
          </div>

          {/* Processing Orders */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Processing
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-xl dark:bg-orange-950/40">
                ⏳
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-orange-500">
              {getStatusCount("Processing")}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Orders being prepared
            </p>
          </div>

          {/* Delivered Orders */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Delivered
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-xl dark:bg-green-950/40">
                ✓
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-green-600">
              {getStatusCount("Delivered")}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Successfully completed
            </p>
          </div>

          {/* Order Value */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Order Value
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl dark:bg-blue-950/40">
                ₹
              </span>
            </div>

            <h3 className="mt-4 text-2xl font-bold text-gray-800 dark:text-white">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Excluding cancelled orders
            </p>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2">

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Paid Orders
            </p>

            <h3 className="mt-3 text-3xl font-bold text-green-600">
              {paidOrders}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Payments successfully received
            </p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Pending Payments
            </p>

            <h3 className="mt-3 text-3xl font-bold text-orange-500">
              {pendingPayments}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Payments awaiting confirmation
            </p>
          </div>
        </div>

        {/* Orders Table */}
        <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">

          <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#eee9e1] pb-5 sm:flex-row sm:items-center dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                All Customer Orders
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Review orders, update delivery progress, and manage payments.
              </p>
            </div>

            <span className="w-fit rounded-xl bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
              {orders.length} Total Orders
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center">
              <div className="mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Loading orders...
              </p>
            </div>
          ) : error && orders.length === 0 ? (
            <div className="flex min-h-[200px] items-center justify-center text-sm text-gray-500 dark:text-gray-400">
              Unable to display orders.
            </div>
          ) : orders.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e8e2d9] bg-[#faf8f4] p-8 text-center dark:border-slate-700 dark:bg-slate-950/40">
              <div className="mb-4 text-5xl">🛍️</div>

              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200">
                No Orders Found
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Customer orders will appear here when they place an order.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#eee9e1] dark:border-slate-700">
              <table className="w-full min-w-[1250px] text-left">

                <thead className="bg-[#f7f4ef] dark:bg-slate-800/80">
                  <tr>
                    {[
                      "Order ID",
                      "Customer",
                      "Order Date",
                      "Total Amount",
                      "Payment Method",
                      "Payment Status",
                      "Order Status",
                      "Update Status",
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
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      className="transition hover:bg-violet-50/40 dark:hover:bg-slate-800/40"
                    >
                      {/* Order ID */}
                      <td className="px-5 py-5">
                        <p className="font-bold text-gray-800 dark:text-white">
                          #{order._id.slice(-8).toUpperCase()}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {order._id}
                        </p>
                      </td>

                      {/* Customer */}
                      <td className="px-5 py-5">
                        <p className="whitespace-nowrap text-sm font-semibold text-gray-700 dark:text-gray-200">
                          {order.user?.name || "Unknown"}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {order.user?.email || "No email"}
                        </p>
                      </td>

                      {/* Order Date */}
                      <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-600 dark:text-gray-300">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      {/* Total Amount */}
                      <td className="whitespace-nowrap px-5 py-5 text-sm font-bold text-gray-800 dark:text-white">
                        ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                      </td>

                      {/* Payment Method */}
                      <td className="px-5 py-5">
                        <span className="rounded-lg border border-[#e8e2d9] bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300">
                          {order.paymentMethod || "—"}
                        </span>
                      </td>

                      {/* Payment Status */}
                      <td className="px-5 py-5">
                        <div className="flex min-w-[150px] flex-col items-start gap-2">
                          <span
                            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold ${getPaymentStatusClass(order.paymentStatus || "Pending")}`}
                          >
                            {order.paymentStatus || "Pending"}
                          </span>

                          {order.paymentMethod === "COD" &&
                            order.paymentStatus === "Pending" &&
                            order.orderStatus === "Delivered" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handlePaymentStatusChange(order._id)
                                }
                                disabled={updatingId === order._id}
                                className="whitespace-nowrap rounded-lg bg-green-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {updatingId === order._id
                                  ? "Updating..."
                                  : "Mark as Paid"}
                              </button>
                            )}

                          {order.paymentMethod === "COD" &&
                            order.paymentStatus === "Pending" &&
                            order.orderStatus !== "Delivered" && (
                              <span className="text-xs text-gray-400">
                                Awaiting delivery
                              </span>
                            )}
                        </div>
                      </td>

                      {/* Order Status */}
                      <td className="px-5 py-5">
                        <span
                          className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusClass(order.orderStatus)}`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>

                      {/* Update Status */}
                      <td className="px-5 py-5">
                        <div className="flex items-center gap-2">
                          <select
                            value={order.orderStatus}
                            disabled={updatingId === order._id}
                            onChange={(e) =>
                              handleStatusChange(
                                order._id,
                                e.target.value
                              )
                            }
                            className="min-w-[140px] rounded-xl border border-[#e5ded3] bg-white px-3 py-2.5 text-sm font-medium text-gray-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-200 dark:focus:ring-violet-900/30"
                          >
                            <option value="Placed">Placed</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>

                          {updatingId === order._id && (
                            <span className="whitespace-nowrap text-xs font-medium text-violet-600 dark:text-violet-400">
                              Updating...
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          {!loading && !error && orders.length > 0 && (
            <div className="mt-5 flex flex-wrap justify-between gap-3 text-xs text-gray-400">
              <p>
                Showing {orders.length} orders
              </p>

              <p>
                {getStatusCount("Placed")} Placed ·{" "}
                {getStatusCount("Shipped")} Shipped ·{" "}
                {getStatusCount("Cancelled")} Cancelled
              </p>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}