
import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  getAllProducts,
  getAllCategories,
  searchProducts,
} from "../services/ProductService";

const getImageUrl = (product) => {
  const image = product?.image || product?.images?.[0];

  if (!image) return "";

  if (image.startsWith("http")) return image;

  return `http://localhost:5000${image}`;          //for displaying the image
};

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price || 0);
};

const getCategoryGender = (categoryName) => {
  if (!categoryName) return "";

  const normalized = categoryName.toLowerCase().replace(/[^a-z]/g, "");

  if (normalized.includes("women")) return "Women";
  if (normalized.includes("men")) return "Men";

  if (normalized.includes("kids") || normalized.includes("children")) {
    return "Kids";
  }

  if (normalized.includes("unisex")) return "Unisex";

  return "";
};

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sort, setSort] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();

  // Read category ID from Navbar URL
  const categoryIdFromURL = searchParams.get("category") || "";

  // Sort products
  const sortProducts = (list, sortValue = sort) => {
    const sorted = [...list];

    if (sortValue === "price-low") {
      sorted.sort((a, b) => a.price - b.price);
    }

    if (sortValue === "price-high") {
      sorted.sort((a, b) => b.price - a.price);
    }

    return sorted;
  };

  const updateProducts = (list, sortValue = sort) => {
    setProducts(sortProducts(list || [], sortValue));
  };

  // Fetch products based on selected category
  const fetchFilteredProducts = async ({
    categoryId = selectedCategory,
    query = searchQuery,
    sortValue = sort,
    categoryList = categories,
  } = {}) => {
    try {
      setLoading(true);
      setError("");

      const selectedCategoryDetails = categoryList.find(
        (category) => category._id === categoryId
      );

      const gender = getCategoryGender(
        selectedCategoryDetails?.name
      );

      const filters = {};

      if (categoryId) {
        filters.category = categoryId;
      }

      if (gender) {
        filters.gender = gender;
      }

      let result;

      if (query.trim()) {
        result = await searchProducts(query.trim(), filters);
      } else {
        result = await getAllProducts(filters);
      }

      updateProducts(result || [], sortValue);
    } catch (err) {
      console.error(err);
      setError("Unable to load products. Please try again.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories and products whenever URL category changes
  useEffect(() => {
    const fetchShopData = async () => {
      try {
        setLoading(true);
        setError("");

        const categoriesData = await getAllCategories();

        const categoryList = categoriesData || [];

        setCategories(categoryList);
        setSelectedCategory(categoryIdFromURL);

        await fetchFilteredProducts({
          categoryId: categoryIdFromURL,
          query: searchQuery,
          sortValue: sort,
          categoryList,
        });
      } catch (err) {
        console.error(err);
        setError("Unable to load products. Please try again.");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchShopData();
  }, [categoryIdFromURL]);

  // Search products
  const handleSearch = async (e) => {
    e.preventDefault();

    await fetchFilteredProducts({
      categoryId: selectedCategory,
      query: searchQuery,
      sortValue: sort,
    });
  };

  // Category filtering
  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);

    if (categoryId) {
      setSearchParams({ category: categoryId });
    } else {
      setSearchParams({});
    }
  };

  // Sorting
  const handleSortChange = (sortValue) => {
    setSort(sortValue);

    updateProducts(products, sortValue);
  };

  // Reset filters
  const handleReset = async () => {
    setSearchQuery("");
    setSelectedCategory("");
    setSort("");

    setSearchParams({});

    try {
      setLoading(true);
      setError("");

      const result = await getAllProducts();

      updateProducts(result || [], "");
    } catch (err) {
      console.error(err);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#f7f7fa] px-5 py-12 text-[#292735] transition-colors duration-300 dark:bg-[#15151c] dark:text-white sm:px-10 lg:px-16 xl:px-20">

      {/* Page Heading */}
      <section className="mb-12">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-violet-500">
          The Collection
        </p>

        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Discover Products
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-7 text-gray-500 dark:text-gray-400">
          Explore thoughtfully selected products, discover new favourites
          and find something that feels just right.
        </p>
      </section>

      {/* Search and Filters */}
      <section className="mb-12 rounded-3xl border border-white bg-white/80 p-6 shadow-[0_8px_30px_rgba(50,45,80,0.05)] backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/80 sm:p-8">

        <form
          onSubmit={handleSearch}
          className="mb-7 flex flex-col gap-4 md:flex-row"
        >
          <div className="relative flex-1">
            <svg
              className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7" strokeWidth="1.7" />
              <path
                d="m16 16 4 4"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>

            <input
              type="text"
              placeholder="Search products, brands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-[#eae8f0] bg-[#fafafd] py-4 pl-14 pr-5 text-sm text-gray-800 outline-none transition focus:border-violet-300 focus:bg-white focus:ring-4 focus:ring-violet-100/60 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-violet-900/30"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#7866a8] px-9 py-4 text-sm font-semibold text-white shadow-[0_5px_14px_rgba(120,102,168,0.18)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#695694] disabled:opacity-50"
          >
            Search
          </button>
        </form>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300">
              Category
            </label>

            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-xl border border-[#eae8f0] bg-[#fafafd] px-4 py-4 text-sm text-gray-700 outline-none transition focus:border-violet-300 focus:ring-4 focus:ring-violet-100/60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="">All Categories</option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sorting */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300">
              Sort By
            </label>

            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="w-full rounded-xl border border-[#eae8f0] bg-[#fafafd] px-4 py-4 text-sm text-gray-700 outline-none transition focus:border-violet-300 focus:ring-4 focus:ring-violet-100/60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="">Recommended</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleReset}
            disabled={loading}
            className="text-sm font-medium text-violet-600 transition hover:text-violet-800 dark:text-violet-400"
          >
            Clear all filters
          </button>
        </div>
      </section>

      {/* Product Section Heading */}
      {!loading && !error && (
        <section className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Our Products
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Find your next favourite.
            </p>
          </div>

          <span className="rounded-full bg-[#eeebf5] px-4 py-2 text-xs font-semibold text-[#7866a8] dark:bg-violet-950 dark:text-violet-300">
            {products.length} Products
          </span>
        </section>
      )}

      {/* Loading */}
      {loading && (
        <div className="py-24 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-violet-100 border-t-violet-500" />

          <p className="mt-5 text-sm text-gray-500 dark:text-gray-400">
            Finding your products...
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
      {!loading && !error && products.length === 0 && (
        <div className="rounded-3xl border border-[#eeeaf4] bg-white px-6 py-20 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="text-5xl">🛍️</div>

          <h2 className="mt-5 text-2xl font-semibold">
            No products found
          </h2>

          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            Try changing your search or selecting another category.
          </p>

          <button
            onClick={handleReset}
            className="mt-6 rounded-xl bg-[#7866a8] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#695694]"
          >
            View All Products
          </button>
        </div>
      )}

      {/* Product Grid */}
      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {products.map((product) => (
            <Link
              key={product._id}
              to={`/products/${product._id}`}
              className="group overflow-hidden rounded-2xl border border-[#eeedf2] bg-white p-3 shadow-[0_5px_20px_rgba(40,35,65,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(40,35,65,0.09)] dark:border-gray-800 dark:bg-gray-900"
            >

              {/* Product Image */}
              <div className="relative aspect-[4/4.5] overflow-hidden rounded-xl bg-[#f5f4f7] dark:bg-gray-800">

                {getImageUrl(product) ? (
                  <img
                    src={getImageUrl(product)}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      e.currentTarget.nextElementSibling.style.display = "flex";
                    }}
                  />
                ) : null}

                <div
                  className={`absolute inset-0 items-center justify-center text-5xl text-gray-300 ${
                    getImageUrl(product) ? "hidden" : "flex"
                  }`}
                >
                  🛍️
                </div>
              </div>

              {/* Product Information */}
              <div className="px-2 pb-2 pt-5">

                {product.brand && (
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
                    {product.brand}
                  </p>
                )}

                <h3 className="line-clamp-2 min-h-12 text-base font-semibold text-[#302d3b] transition-colors group-hover:text-[#7866a8] dark:text-gray-100">
                  {product.name}
                </h3>

                <div className="mt-4 flex items-center justify-between">
                  <p className="text-lg font-semibold text-[#7866a8] dark:text-violet-400">
                    {formatPrice(product.price)}
                  </p>

                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f1eef7] text-lg text-[#7866a8] transition duration-300 group-hover:bg-[#7866a8] group-hover:text-white dark:bg-violet-950 dark:text-violet-300">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
