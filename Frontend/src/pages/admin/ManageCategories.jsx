import { useEffect, useState } from "react";
import api from "../../services/Api";
import { getBackendAssetUrl } from "../../services/BackendUrl";

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [categoryImage, setCategoryImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/categories");

      setCategories(response.data.categories || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to fetch categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }

      setCategoryImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();

    if (!categoryName.trim()) {
      setError("Please enter a category name.");
      return;
    }

    if (!categoryImage) {
      setError("Please select a category image.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append("name", categoryName.trim());
      formData.append("image", categoryImage);

      await api.post("/categories", formData);

      setCategoryName("");
      setCategoryImage(null);
      setImagePreview("");

      setSuccess("Category added successfully!");

      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to add category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (categoryId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(categoryId);
      setError("");
      setSuccess("");

      await api.delete(`/categories/${categoryId}`);

      setCategories((prev) =>
        prev.filter((category) => category._id !== categoryId)
      );

      setSuccess("Category deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete category."
      );
    } finally {
      setDeletingId("");
    }
  };

  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return getBackendAssetUrl(image);
  };

  const inputClass =
    "w-full rounded-xl border border-[#e8e2d9] bg-white/80 px-4 py-3.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100/70 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white dark:focus:border-violet-500 dark:focus:ring-violet-900/30";

  return (
    <main className="min-h-screen w-full bg-[#f6f3ee] px-4 py-8 sm:px-7 lg:px-10 xl:px-14 dark:bg-[#101522]">
      <div className="mx-auto w-full max-w-[1800px]">

        {/* Header */}
        <div className="mb-9">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-violet-600">
            Store Management
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#25232b] sm:text-4xl dark:text-white">
            Manage Categories
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Organize your store collections and manage product categories.
          </p>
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

        {/* Main Layout */}
        <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(340px,0.8fr)_minmax(0,1.8fr)]">

          {/* Add Category Form */}
          <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">
            <div className="mb-7 border-b border-[#eee9e1] pb-5 dark:border-slate-800">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-2xl shadow-[5px_5px_15px_#e8e3dc,-5px_-5px_15px_#ffffff] dark:bg-slate-800 dark:shadow-none">
                ✦
              </div>

              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                Add New Category
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Create a new collection for your store.
              </p>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-6">

              {/* Category Name */}
              <div>
                <label className="mb-2.5 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Category Name
                </label>

                <input
                  type="text"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="e.g. Women's Clothing"
                  className={inputClass}
                  required
                />
              </div>

              {/* Category Image */}
              <div>
                <label className="mb-2.5 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Category Image
                </label>

                <label className="flex min-h-[230px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#ddd5c9] bg-[#faf8f4] p-5 text-center transition hover:border-violet-400 hover:bg-violet-50/40 dark:border-slate-700 dark:bg-slate-950/50 dark:hover:bg-slate-800">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Category Preview"
                      className="h-52 w-full rounded-xl object-contain"
                    />
                  ) : (
                    <>
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-[5px_5px_15px_#e8e3dc,-5px_-5px_15px_#ffffff] dark:bg-slate-800 dark:shadow-none">
                        📷
                      </div>

                      <p className="font-semibold text-gray-700 dark:text-gray-200">
                        Click to upload an image
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        PNG, JPG or WEBP
                      </p>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    required
                  />
                </label>

                {imagePreview && (
                  <p className="mt-3 text-center text-xs font-medium text-green-600">
                    ✓ Image selected successfully
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-violet-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-violet-200/60 transition hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-violet-300/60 disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-none"
              >
                {saving ? "Adding Category..." : "+ Add Category"}
              </button>
            </form>
          </section>

          {/* Existing Categories */}
          <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">

            {/* Section Header */}
            <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#eee9e1] pb-5 sm:flex-row sm:items-center dark:border-slate-800">
              <div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                  Existing Categories
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  View and organize your store collections.
                </p>
              </div>

              <span className="w-fit rounded-xl bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                {categories.length} Categories
              </span>
            </div>

            {loading ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center">
                <div className="mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Loading categories...
                </p>
              </div>
            ) : categories.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e8e2d9] bg-[#faf8f4] p-8 text-center dark:border-slate-700 dark:bg-slate-950/40">
                <div className="mb-4 text-5xl">🗂️</div>

                <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200">
                  No Categories Yet
                </h3>

                <p className="mt-2 max-w-sm text-sm text-gray-400">
                  Your categories will appear here once you create your first collection.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
                {categories.map((category) => (
                  <div
                    key={category._id}
                    className="group overflow-hidden rounded-2xl border border-[#eee9e1] bg-white shadow-[0_5px_20px_rgba(70,55,35,0.04)] transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-[0_15px_35px_rgba(70,55,35,0.09)] dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-violet-800"
                  >
                    <div className="relative h-48 overflow-hidden bg-[#f5f1eb] dark:bg-slate-950">
                      {category.image ? (
                        <img
                          src={getImageUrl(category.image)}
                          alt={category.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-4xl text-gray-300">
                          🗂️
                        </div>
                      )}

                      <div className="absolute left-3 top-3 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-bold text-violet-700 shadow-sm backdrop-blur-md dark:bg-slate-900/90 dark:text-violet-300">
                        Collection
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 p-4">
                      <h3 className="min-w-0 truncate font-bold text-gray-800 dark:text-white">
                        {category.name}
                      </h3>

                      <button
                        type="button"
                        onClick={() => handleDelete(category._id)}
                        disabled={deletingId === category._id}
                        className="shrink-0 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:border-red-200 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/60"
                      >
                        {deletingId === category._id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Footer Note */}
        <div className="mt-7 rounded-2xl border border-white/80 bg-white/60 px-6 py-4 text-sm text-gray-500 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-900/50 dark:text-gray-400">
          <span className="font-semibold text-gray-700 dark:text-gray-200">
            Note:
          </span>{" "}
          Deleting a category may affect products assigned to it. Make sure to review your products before deleting a category.
        </div>

      </div>
    </main>
  );
}