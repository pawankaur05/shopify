
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getAllCategories } from "../services/ProductService";
import { getBackendAssetUrl } from "../services/BackendUrl";

const getImageUrl = (category) => {
  const image = category?.image;

  if (!image) return "";

  return getBackendAssetUrl(image);
};

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAllCategories();

        setCategories(response || []);
      } catch (err) {
        console.error("Categories error:", err);
        setError("Unable to load categories. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <main className="min-h-screen w-full bg-[#f7f7fa] px-5 py-12 text-[#292735] transition-colors duration-300 dark:bg-[#15151c] dark:text-white sm:px-10 lg:px-16 xl:px-20">

      {/* Heading */}
      <section className="mb-12">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-violet-500">
          Explore Our Collection
        </p>

        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Shop By Category
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-7 text-gray-500 dark:text-gray-400">
          Browse through our carefully organised collections
          and discover products that suit your style.
        </p>
      </section>

      {/* Category Count */}
      {!loading && !error && (
        <div className="mb-7 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">
            All Collections
          </h2>

          <span className="rounded-full bg-[#eeebf5] px-4 py-2 text-xs font-semibold text-[#7866a8] dark:bg-violet-950 dark:text-violet-300">
            {categories.length} Categories
          </span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="py-24 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-violet-100 border-t-violet-500" />

          <p className="mt-5 text-sm text-gray-500 dark:text-gray-400">
            Loading categories...
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-100 bg-white p-6 text-center text-sm text-red-500 dark:border-red-900 dark:bg-gray-900">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && categories.length === 0 && (
        <div className="rounded-3xl border border-[#eeeaf4] bg-white px-6 py-20 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="text-5xl">🛍️</div>

          <h2 className="mt-5 text-2xl font-semibold">
            No Categories Available
          </h2>

          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            New collections will appear here soon.
          </p>
        </div>
      )}

      {/* Category Grid */}
      {!loading && !error && categories.length > 0 && (
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {categories.map((category, index) => (
            <Link
              key={category._id}
              to={`/category/${category._id}`}
              className="group overflow-hidden rounded-2xl border border-[#eeedf2] bg-white p-3 shadow-[0_5px_20px_rgba(40,35,65,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(40,35,65,0.09)] dark:border-gray-800 dark:bg-gray-900"
            >

              {/* Category Image */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#f5f4f7] dark:bg-gray-800">

                {getImageUrl(category) ? (
                  <img
                    src={getImageUrl(category)}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      e.currentTarget.nextElementSibling.style.display = "flex";
                    }}
                  />
                ) : null}

                <div
                  className={`absolute inset-0 items-center justify-center text-5xl text-gray-300 ${
                    getImageUrl(category) ? "hidden" : "flex"
                  }`}
                >
                  🛍️
                </div>

                {/* Category Number */}
                <span className="absolute left-3 top-3 rounded-full border border-white/70 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#7866a8] shadow-sm backdrop-blur-md">
                  {String(index + 1).padStart(2, "0")}
                </span>

              </div>

              {/* Category Information */}
              <div className="flex items-center justify-between px-3 pb-3 pt-5">

                <div className="min-w-0 pr-3">
                  <h3 className="text-lg font-semibold text-[#302d3b] transition-colors group-hover:text-[#7866a8] dark:text-gray-100">
                    {category.name}
                  </h3>

                  {category.description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                      {category.description}
                    </p>
                  )}
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f1eef7] text-lg text-[#7866a8] transition duration-300 group-hover:bg-[#7866a8] group-hover:text-white dark:bg-violet-950 dark:text-violet-300">
                  →
                </span>

              </div>

            </Link>
          ))}

        </div>
      )}

    </main>
  );
}
