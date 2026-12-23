import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/Api";

export default function ManageProducts() {
  const navigate = useNavigate();

  const [productList, setProductList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const getImageUrl = (image) => {
    if (!image || typeof image !== "string") {
      return "/placeholder.png";
    }

    if (image.startsWith("http")) {
      return image;
    }

    return `http://localhost:5000${image}`;
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products");

      console.log("Fetched Products:", response.data);

      const fetchedProducts = Array.isArray(response.data)
        ? response.data
        : response.data.products || [];

      setProductList(fetchedProducts);
    } catch (error) {
      console.error("Fetch Products Error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to fetch products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await api.delete(`/products/${id}`);

      setProductList((prev) =>
        prev.filter((product) => product._id !== id)
      );

      setSuccess("Product deleted successfully.");
    } catch (error) {
      console.error("Delete Product Error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProducts = productList.filter((product) => {
    const query = searchQuery.toLowerCase().trim();

    if (!query) return true;

    const name = product.name?.toLowerCase() || "";
    const category =
      typeof product.category === "object"
        ? product.category?.name?.toLowerCase() || ""
        : product.category?.toLowerCase() || "";
    const brand = product.brand?.toLowerCase() || "";

    return (
      name.includes(query) ||
      category.includes(query) ||
      brand.includes(query)
    );
  });

  const totalProducts = productList.length;

  const activeProducts = productList.filter(
    (product) => product.isActive !== false
  ).length;

  const outOfStock = productList.filter(
    (product) => Number(product.stock) === 0
  ).length;

  const lowStock = productList.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= 5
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
              Manage Products
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Organize your product catalog, manage listings, and keep your store updated.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchProducts}
              disabled={loading}
              className="rounded-xl border border-[#e5ded3] bg-white/80 px-5 py-3 text-sm font-bold text-gray-600 transition hover:border-violet-300 hover:text-violet-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900/70 dark:text-gray-300"
            >
              ↻ Refresh
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/products/add")}
              className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200/60 transition hover:-translate-y-0.5 hover:bg-violet-700 dark:shadow-none"
            >
              + Add Product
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
              {totalProducts}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Products in your catalog
            </p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Active Products
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-xl dark:bg-green-950/40">
                ✓
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-green-600">
              {activeProducts}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Currently available listings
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
              Products currently unavailable
            </p>
          </div>
        </div>

        {/* Products Table */}
        <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">

          <div className="mb-7 flex flex-col justify-between gap-5 border-b border-[#eee9e1] pb-5 lg:flex-row lg:items-center dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                Product Catalog
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                View, search, edit, and manage all your products.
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
                  placeholder="Search products, brands, categories..."
                  className="w-full rounded-xl border border-[#e5ded3] bg-white/80 py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-violet-900/30"
                />
              </div>

              <span className="flex items-center justify-center rounded-xl bg-violet-50 px-4 py-3 text-sm font-bold text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                {filteredProducts.length} Products
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center">
              <div className="mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Loading products...
              </p>
            </div>
          ) : error && productList.length === 0 ? (
            <div className="flex min-h-[200px] items-center justify-center text-sm text-gray-500 dark:text-gray-400">
              Unable to display products.
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e8e2d9] bg-[#faf8f4] p-8 text-center dark:border-slate-700 dark:bg-slate-950/40">
              <div className="mb-4 text-5xl">📦</div>

              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200">
                {searchQuery
                  ? "No Matching Products"
                  : "No Products Found"}
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                {searchQuery
                  ? "Try searching with another product name or category."
                  : "Start building your catalog by adding your first product."}
              </p>

              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700"
                >
                  Clear Search
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate("/admin/products/add")}
                  className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700"
                >
                  + Add Product
                </button>
              )}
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
                      "Stock",
                      "Status",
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
                  {filteredProducts.map((product) => {
                    const stock = Number(product.stock || 0);

                    const stockStatus =
                      stock === 0
                        ? "Out of Stock"
                        : stock <= 5
                        ? "Low Stock"
                        : "In Stock";

                    return (
                      <tr
                        key={product._id}
                        className="transition hover:bg-violet-50/40 dark:hover:bg-slate-800/40"
                      >
                        {/* Product */}
                        <td className="px-5 py-5">
                          <div className="flex min-w-[230px] items-center gap-4">
                            <img
                              src={getImageUrl(
                                product.images?.[0] || product.image
                              )}
                              alt={product.name}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = "/placeholder.png";
                              }}
                              className="h-16 w-16 shrink-0 rounded-xl border border-[#eee9e1] bg-white object-cover dark:border-slate-700"
                            />

                            <div>
                              <p className="max-w-[220px] font-bold text-gray-800 dark:text-white">
                                {product.name}
                              </p>

                              <p className="mt-1 text-xs text-gray-400">
                                {product.brand || "No brand"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-5 py-5">
                          <span className="rounded-lg bg-[#f4f1eb] px-3 py-2 text-xs font-semibold text-gray-600 dark:bg-slate-800 dark:text-gray-300">
                            {typeof product.category === "object"
                              ? product.category?.name || "Uncategorized"
                              : product.category || "Uncategorized"}
                          </span>
                        </td>

                        {/* Price */}
                        <td className="whitespace-nowrap px-5 py-5">
                          <p className="font-bold text-gray-800 dark:text-white">
                            ₹{Number(product.price || 0).toLocaleString("en-IN")}
                          </p>

                          {product.originalPrice > product.price && (
                            <p className="mt-1 text-xs text-gray-400 line-through">
                              ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                            </p>
                          )}
                        </td>

                        {/* Stock */}
                        <td className="px-5 py-5">
                          <span className="font-bold text-gray-700 dark:text-gray-200">
                            {stock}
                          </span>
                          <span className="ml-1 text-xs text-gray-400">
                            units
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-5">
                          <div className="flex flex-col items-start gap-2">
                            <span
                              className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold ${
                                stockStatus === "In Stock"
                                  ? "border-green-200 bg-green-50 text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400"
                                  : stockStatus === "Low Stock"
                                  ? "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/50 dark:bg-orange-950/30 dark:text-orange-400"
                                  : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400"
                              }`}
                            >
                              {stockStatus}
                            </span>

                            {product.isActive === false && (
                              <span className="rounded-full border border-gray-200 bg-gray-100 px-3 py-1 text-xs font-bold text-gray-500 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-400">
                                Inactive
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/admin/products/edit/${product._id}`
                                )
                              }
                              className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs font-bold text-blue-600 transition hover:bg-blue-100 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-400"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(product._id)}
                              disabled={deletingId === product._id}
                              className="rounded-lg border border-red-100 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
                            >
                              {deletingId === product._id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          )}

          {!loading && !error && filteredProducts.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
              <p>
                Showing {filteredProducts.length} of {totalProducts} products
              </p>

              <p>
                Catalog Management
              </p>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}