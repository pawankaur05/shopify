
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/Api";
import { addToCart as addProductToCart } from "../services/CartService";
import { getBackendAssetUrl } from "../services/BackendUrl";

const getImageUrl = (product) => {
  const image = product?.image || product?.images?.[0];

  if (!image) return "";

  return getBackendAssetUrl(image);
};

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price || 0);
};

export default function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch wishlist
  const fetchWishlist = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/wishlist");

      setWishlistItems(
        response.data.wishlist?.products || []
      );
    } catch (err) {
      console.error("Wishlist error:", err);
      setError("Unable to load your wishlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  // Remove product from wishlist
  const handleRemove = async (productId) => {
    try {
      setProcessing(productId);
      setMessage("");
      setError("");

      await api.delete(`/wishlist/${productId}`);

      setWishlistItems((prev) =>
        prev.filter((item) => {
          const id = item._id || item.product?._id;
          return id !== productId;
        })
      );

      setMessage("Product removed from your wishlist.");
    } catch (err) {
      console.error("Remove wishlist error:", err);
      setError("Unable to remove this product.");
    } finally {
      setProcessing("");
    }
  };

  // Add product to cart
  const handleAddToCart = async (productId) => {
    try {
      setProcessing(productId);
      setMessage("");
      setError("");

      await addProductToCart(productId, 1);

      setMessage("Product successfully added to your cart.");
    } catch (err) {
      console.error("Add to cart error:", err);
      setError("Unable to add this product to your cart.");
    } finally {
      setProcessing("");
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#f7f7fa] px-5 py-12 text-[#292735] transition-colors duration-300 dark:bg-[#15151c] dark:text-white sm:px-10 lg:px-16 xl:px-20">

      {/* Heading */}
      <section className="mb-12">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-violet-500">
          Your Personal Collection
        </p>

        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          My Wishlist
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-7 text-gray-500 dark:text-gray-400">
          Keep the things you love in one place.
          Your favourite finds are always just a click away.
        </p>
      </section>

      {/* Messages */}
      {message && (
        <div className="mb-6 rounded-xl border border-green-100 bg-green-50 px-5 py-4 text-sm font-medium text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-sm font-medium text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Wishlist Count */}
      {!loading && !error && (
        <div className="mb-7 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">
            Saved Products
          </h2>

          <span className="rounded-full bg-[#eeebf5] px-4 py-2 text-xs font-semibold text-[#7866a8] dark:bg-violet-950 dark:text-violet-300">
            {wishlistItems.length} Items
          </span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="py-24 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-violet-100 border-t-violet-500" />

          <p className="mt-5 text-sm text-gray-500 dark:text-gray-400">
            Loading your wishlist...
          </p>
        </div>
      )}

      {/* Empty Wishlist */}
      {!loading && !error && wishlistItems.length === 0 && (
        <div className="rounded-3xl border border-[#eeeaf4] bg-white px-6 py-24 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f1eef7] text-4xl dark:bg-violet-950">
            ♡
          </div>

          <h2 className="mt-7 text-2xl font-semibold">
            Your wishlist is empty
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500 dark:text-gray-400">
            You haven't saved anything yet.
            Explore our collection and add your favourite products here.
          </p>

          <Link
            to="/shop"
            className="mt-7 inline-flex rounded-xl bg-[#7866a8] px-8 py-4 text-sm font-semibold text-white shadow-[0_5px_14px_rgba(120,102,168,0.18)] transition hover:-translate-y-0.5 hover:bg-[#695694]"
          >
            Explore Products →
          </Link>

        </div>
      )}

      {/* Wishlist Products */}
      {!loading && wishlistItems.length > 0 && (
        <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {wishlistItems.map((item) => {
            const product = item.product || item;
            const productId = product._id;

            return (
              <div
                key={productId}
                className="group overflow-hidden rounded-2xl border border-[#eeedf2] bg-white p-3 shadow-[0_5px_20px_rgba(40,35,65,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(40,35,65,0.09)] dark:border-gray-800 dark:bg-gray-900"
              >

                {/* Product Image */}
                <Link
                  to={`/products/${productId}`}
                  className="relative block aspect-[4/4.5] overflow-hidden rounded-xl bg-[#f5f4f7] dark:bg-gray-800"
                >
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

                  {/* Wishlist Heart */}
                  <div className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/85 text-xl text-rose-500 shadow-sm backdrop-blur-md">
                    ♥
                  </div>
                </Link>

                {/* Product Details */}
                <div className="px-2 pb-2 pt-5">

                  {product.brand && (
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
                      {product.brand}
                    </p>
                  )}

                  <Link to={`/products/${productId}`}>
                    <h3 className="line-clamp-2 min-h-12 text-base font-semibold text-[#302d3b] transition-colors group-hover:text-[#7866a8] dark:text-gray-100">
                      {product.name}
                    </h3>
                  </Link>

                  <p className="mt-4 text-lg font-semibold text-[#7866a8] dark:text-violet-400">
                    {formatPrice(product.price)}
                  </p>

                  {/* Buttons */}
                  <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">

                    <button
                      onClick={() => handleAddToCart(productId)}
                      disabled={processing === productId}
                      className="w-full rounded-xl bg-[#7866a8] py-3 text-sm font-semibold text-white transition hover:bg-[#695694] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {processing === productId
                        ? "Please wait..."
                        : "Add to Cart"}
                    </button>

                    <button
                      onClick={() => handleRemove(productId)}
                      disabled={processing === productId}
                      className="w-full rounded-xl border border-[#eae8f0] bg-[#fafafd] py-3 text-sm font-medium text-gray-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
                    >
                      Remove
                    </button>

                  </div>

                </div>
              </div>
            );
          })}

        </div>
      )}

    </main>
  );
}
