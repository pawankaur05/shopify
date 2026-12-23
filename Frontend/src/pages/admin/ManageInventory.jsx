import { useEffect, useState } from "react";
import api from "../../services/Api";
import { getBackendAssetUrl } from "../../services/BackendUrl";

export default function ManageInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [newStock, setNewStock] = useState("");
  const [saving, setSaving] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");

  const fetchInventory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/inventory");

      setProducts(response.data.products || []);
      setActiveFilter("all");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to fetch inventory."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchLowStock = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/inventory/low-stock");

      setProducts(response.data.products || []);
      setActiveFilter("low");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to fetch low-stock products."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStock = async (id) => {
    if (
      newStock === "" ||
      !Number.isInteger(Number(newStock)) ||
      Number(newStock) < 0
    ) {
      setError("Please enter a valid stock quantity.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.put(`/inventory/${id}`, {
        stock: Number(newStock),
      });

      setSuccess("Stock updated successfully.");
      setEditingId(null);
      setNewStock("");

      if (activeFilter === "low") {
        await fetchLowStock();
      } else {
        await fetchInventory();
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to update stock."
      );
    } finally {
      setSaving(false);
    }
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return "Out of Stock";
    if (stock <= 5) return "Low Stock";
    return "In Stock";
  };

  const getStatusClass = (status) => {
    if (status === "In Stock") {
      return "border-green-200 bg-green-50 text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400";
    }

    if (status === "Low Stock") {
      return "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/50 dark:bg-orange-950/30 dark:text-orange-400";
    }

    return "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400";
  };

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const outOfStock = products.filter(
    (product) => Number(product.stock) === 0
  ).length;

  const lowStock = products.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= 5
  ).length;

  const inStock = products.filter(
    (product) => Number(product.stock) > 5
  ).length;

  const getImageUrl = (image) => {
    if (!image || typeof image !== "string") return "";

    if (image.startsWith("http")) return image;

    return getBackendAssetUrl(image);
  };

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
              Inventory Management
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Monitor product stock, track availability, and manage inventory levels.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchInventory}
              disabled={loading}
              className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
                activeFilter === "all"
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-200/60 dark:shadow-none"
                  : "border border-[#e5ded3] bg-white/80 text-gray-600 hover:border-violet-300 hover:text-violet-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-gray-300"
              }`}
            >
              All Products
            </button>

            <button
              type="button"
              onClick={fetchLowStock}
              disabled={loading}
              className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
                activeFilter === "low"
                  ? "bg-orange-500 text-white shadow-lg shadow-orange-200/60 dark:shadow-none"
                  : "border border-[#e5ded3] bg-white/80 text-gray-600 hover:border-orange-300 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-gray-300"
              }`}
            >
              Low Stock
            </button>
          </div>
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

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Products
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-xl dark:bg-violet-950/40">
                📦
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-gray-800 dark:text-white">
              {products.length}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Products in current view
            </p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Units
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl dark:bg-blue-950/40">
                🏷️
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-gray-800 dark:text-white">
              {totalStock}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Available stock units
            </p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Low Stock
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-xl dark:bg-orange-950/40">
                ⚠️
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-orange-500">
              {lowStock}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Products needing restocking
            </p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Out of Stock
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-xl dark:bg-red-950/40">
                ⛔
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-red-500">
              {outOfStock}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Products unavailable
            </p>
          </div>
        </div>

        {/* Inventory Table */}
        <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">

          <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#eee9e1] pb-5 sm:flex-row sm:items-center dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                {activeFilter === "low"
                  ? "Low Stock Products"
                  : "All Inventory"}
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Update stock quantities and monitor product availability.
              </p>
            </div>

            <span className="w-fit rounded-xl bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
              {products.length} Products
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center">
              <div className="mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Loading inventory...
              </p>
            </div>
          ) : error ? (
            <div className="flex min-h-[200px] items-center justify-center text-sm text-gray-500 dark:text-gray-400">
              Unable to display inventory.
            </div>
          ) : products.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e8e2d9] bg-[#faf8f4] p-8 text-center dark:border-slate-700 dark:bg-slate-950/40">
              <div className="mb-4 text-5xl">📦</div>

              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200">
                No Products Found
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                There are no products to display in this inventory view.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#eee9e1] dark:border-slate-700">
              <table className="w-full min-w-[950px] text-left">

                <thead className="bg-[#f7f4ef] dark:bg-slate-800/80">
                  <tr>
                    {[
                      "Product",
                      "Category",
                      "Price",
                      "Available Stock",
                      "Stock Status",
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
                  {products.map((product) => {
                    const status = getStockStatus(
                      Number(product.stock)
                    );

                    return (
                      <tr
                        key={product._id}
                        className="transition hover:bg-violet-50/40 dark:hover:bg-slate-800/40"
                      >
                        {/* Product */}
                        <td className="px-5 py-5">
                          <div className="flex min-w-[220px] items-center gap-4">
                            {product.image ? (
                              <img
                                src={getImageUrl(product.image)}
                                alt={product.name}
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                  e.currentTarget.nextElementSibling.style.display = "flex";
                                }}
                                className="h-14 w-14 rounded-xl border border-[#eee9e1] bg-white object-cover dark:border-slate-700"
                              />
                            ) : null}

                            <div
                              style={{
                                display: product.image ? "none" : "flex",
                              }}
                              className="h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#f1eee8] text-2xl dark:bg-slate-800"
                            >
                              📦
                            </div>

                            <div>
                              <p className="max-w-[200px] font-bold text-gray-800 dark:text-white">
                                {product.name}
                              </p>

                              <p className="mt-1 text-xs text-gray-400">
                                ID: {product._id.slice(-8)}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-5 py-5 text-sm text-gray-600 dark:text-gray-300">
                          {product.category?.name || "Uncategorized"}
                        </td>

                        {/* Price */}
                        <td className="whitespace-nowrap px-5 py-5 text-sm font-semibold text-gray-700 dark:text-gray-200">
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </td>

                        {/* Stock */}
                        <td className="px-5 py-5">
                          {editingId === product._id ? (
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={newStock}
                              onChange={(e) =>
                                setNewStock(e.target.value)
                              }
                              className="w-28 rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-violet-900/30"
                              autoFocus
                            />
                          ) : (
                            <span className="text-lg font-bold text-gray-800 dark:text-white">
                              {product.stock}
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-5 py-5">
                          <span
                            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusClass(status)}`}
                          >
                            {status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-5">
                          {editingId === product._id ? (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateStock(product._id)
                                }
                                disabled={saving}
                                className="rounded-lg bg-green-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
                              >
                                {saving ? "Saving..." : "Save"}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(null);
                                  setNewStock("");
                                  setError("");
                                }}
                                disabled={saving}
                                className="rounded-lg border border-[#e5ded3] bg-white px-4 py-2.5 text-xs font-bold text-gray-600 transition hover:bg-[#f5f1eb] dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(product._id);
                                setNewStock(String(product.stock));
                                setError("");
                                setSuccess("");
                              }}
                              className="rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-200/50 transition hover:-translate-y-0.5 hover:bg-violet-700 dark:shadow-none"
                            >
                              Update Stock
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          )}

          {/* Table Footer */}
          {!loading && !error && products.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
              <p>
                Showing {products.length} products
              </p>

              <p>
                Stock levels:{" "}
                <span className="font-semibold text-green-600">
                  {inStock} In Stock
                </span>
                {" · "}
                <span className="font-semibold text-orange-500">
                  {lowStock} Low
                </span>
                {" · "}
                <span className="font-semibold text-red-500">
                  {outOfStock} Out
                </span>
              </p>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}