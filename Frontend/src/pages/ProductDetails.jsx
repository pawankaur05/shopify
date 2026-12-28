
import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/Api";

import {
  getSingleProduct,
  getProductsByCategory,
} from "../services/ProductService";

import { addToCart as addProductToCart } from "../services/CartService";
import { getBackendAssetUrl } from "../services/BackendUrl";

const getImageUrl = (image) => {
  if (!image || typeof image !== "string") return "";

  return getBackendAssetUrl(image);
};

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
};

export default function ProductDetails() {
  const { id } = useParams();
   useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [id]);

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);

  // Fetch Single Product
  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getSingleProduct(id);

        if (!isMounted) return;

        if (!data) {
          setProduct(null);
          setError("Product not found.");
          return;
        }

        setProduct(data);
        setSelectedImage(data.image || data.images?.[0] || "");
        setSelectedSize("");
        setSelectedColor("");
        setQuantity(1);
        setCartMessage("");
      } catch (error) {
        console.log("Error fetching product:", error);

        if (isMounted) {
          setError("Unable to load product.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Fetch Product Reviews
  const fetchReviews = async () => {
    try {
      setReviewLoading(true);
      setReviewMessage("");

      const response = await api.get(`/reviews/${id}`);

      setReviews(response.data.reviews || []);
    } catch (error) {
      console.log("Error fetching reviews:", error);
      setReviewMessage("Unable to load reviews.");
    } finally {
      setReviewLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [id]);

  // Fetch Related Products
  useEffect(() => {
    let isMounted = true;

    const fetchRelatedProducts = async () => {
      if (!product?.category) {
        setRelatedProducts([]);
        return;
      }

      try {
        setRelatedLoading(true);

        const categoryId =
          typeof product.category === "object"
            ? product.category._id
            : product.category;

        if (!categoryId) {
          setRelatedProducts([]);
          return;
        }

        const data = await getProductsByCategory(categoryId);

        if (!isMounted) return;

        const filteredProducts = (data || []).filter(
          (item) => item._id !== product._id
        );

        setRelatedProducts(filteredProducts.slice(0, 8));
      } catch (error) {
        console.log("Error fetching related products:", error);

        if (isMounted) {
          setRelatedProducts([]);
        }
      } finally {
        if (isMounted) {
          setRelatedLoading(false);
        }
      }
    };

    fetchRelatedProducts();

    return () => {
      isMounted = false;
    };
  }, [product]);

  // Add to Cart
  const addToCart = async () => {
    if (!product) return;

    if (product.sizes?.length > 0 && !selectedSize) {
      setCartMessage("Please select a size.");
      return;
    }

    if (product.colors?.length > 0 && !selectedColor) {
      setCartMessage("Please select a color.");
      return;
    }

    if (quantity < 1 || quantity > 10) {
      setCartMessage("You can order a maximum of 10 items of this product.");
      return;
    }

    if (quantity > Number(product.stock)) {
      setCartMessage("Please select a valid quantity.");
      return;
    }

    try {
      setAddingToCart(true);
      setCartMessage("");

      await addProductToCart(product._id, quantity);

      setCartMessage("Product added to cart successfully!");
    } catch (error) {
      console.log("Add to cart error:", error);

      setCartMessage(
        error.response?.data?.message || "Unable to add product to cart."
      );
    } finally {
      setAddingToCart(false);
    }
  };

  // Add to Wishlist
  const addToWishlist = async () => {
    if (!product) return;

    try {
      setCartMessage("");

      await api.post("/wishlist", {
        productId: product._id,
      });

      setCartMessage("Product added to wishlist successfully!");
    } catch (error) {
      console.log("Wishlist error:", error);

      setCartMessage(
        error.response?.data?.message ||
          "Unable to add product to wishlist."
      );
    }
  };

  // Submit Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!reviewComment.trim()) {
      setReviewMessage("Please write a review.");
      return;
    }

    try {
      setSubmittingReview(true);
      setReviewMessage("");

      await api.post(`/reviews/${id}`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });

      setReviewComment("");
      setReviewRating(5);

      setReviewMessage("Review submitted successfully!");

      await fetchReviews();
    } catch (error) {
      setReviewMessage(
        error.response?.data?.message || "Unable to submit review."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  // Delete Own Review
  const handleDeleteReview = async (reviewId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete your review?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/reviews/${reviewId}`);

      setReviews((previousReviews) =>
        previousReviews.filter((review) => review._id !== reviewId)
      );

      setReviewMessage("Review deleted successfully!");
    } catch (error) {
      setReviewMessage(
        error.response?.data?.message || "Unable to delete review."
      );
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f4ef] py-32 text-center dark:bg-gray-950">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-violet-100 border-t-violet-500" />
        <h1 className="mt-6 text-xl font-semibold text-stone-700 dark:text-white">
          Preparing your experience...
        </h1>
      </div>
    );
  }

  // Error
  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#f7f4ef] py-32 text-center dark:bg-gray-950">
        <h1 className="text-3xl font-bold text-stone-900 dark:text-white">
          Product Not Found
        </h1>

        <p className="mt-3 text-stone-500 dark:text-gray-400">
          {error || "This product is unavailable."}
        </p>

        <Link
          to="/shop"
          className="mt-7 inline-block rounded-2xl bg-violet-600 px-8 py-3 font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  const availableQuantity = Math.max(0, Number(product.stock) || 0);

  const productImages = [
    ...new Set([product.image, ...(product.images || [])].filter(Boolean)),
  ];

  return (
    <main className="min-h-screen w-full overflow-hidden bg-[#f6f3ee] px-4 py-10 text-[#403a35] transition-colors duration-300 dark:bg-[#15151c] dark:text-white sm:px-7 lg:px-10 xl:px-14">

      {/* Background Decorative Elements */}
      <div className="pointer-events-none fixed left-0 top-40 -z-0 h-72 w-72 rounded-full bg-[#e9dcff]/40 blur-[100px]" />
      <div className="pointer-events-none fixed right-0 top-96 -z-0 h-72 w-72 rounded-full bg-[#f2e3ce]/50 blur-[100px]" />

      <div className="relative z-10 mx-auto w-full max-w-[1800px]">

        {/* Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-stone-500 dark:text-gray-400">
          <Link to="/" className="transition hover:text-violet-600">
            Home
          </Link>

          <span>/</span>

          <Link to="/shop" className="transition hover:text-violet-600">
            Shop
          </Link>

          <span>/</span>

          <span className="font-semibold text-violet-700 dark:text-violet-400">
            {product.name}
          </span>
        </div>

        {/* Main Product Section */}
        <section className="grid grid-cols-1 items-start gap-7 xl:grid-cols-[1.08fr_0.92fr] xl:gap-10">

          {/* Product Gallery */}
          <div className="rounded-[2rem] border border-white/80 bg-white/55 p-4 shadow-[12px_12px_35px_rgba(130,110,85,0.10),-8px_-8px_25px_rgba(255,255,255,0.8)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[10px_10px_30px_rgba(0,0,0,0.25)] sm:p-6">

            {/* Main Image */}
            <div className="group relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-[1.5rem] border border-white/80 bg-gradient-to-br from-[#f5f0e9] via-white to-[#eee8f5] p-5 shadow-[inset_5px_5px_15px_rgba(150,130,100,0.08),inset_-5px_-5px_15px_rgba(255,255,255,0.9)] dark:border-white/10 dark:bg-gradient-to-br dark:from-gray-800 dark:via-gray-900 dark:to-slate-900 sm:min-h-[580px]">

              <div className="absolute left-6 top-6 z-10 rounded-full border border-white/80 bg-white/65 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-700 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-black/30 dark:text-violet-300">
                Premium Collection
              </div>

              {selectedImage ? (
                <img
                  src={getImageUrl(selectedImage)}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="max-h-[540px] w-full object-contain transition duration-700 group-hover:scale-[1.04]"
                />
              ) : (
                <span className="text-8xl">🛍️</span>
              )}
            </div>

            {/* Additional Images */}
            {productImages.length > 1 && (
              <div className="mt-6 flex gap-4 overflow-x-auto px-1 pb-2">
                {productImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className={`h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 bg-white/60 p-1 shadow-[5px_5px_12px_rgba(130,110,85,0.10),-4px_-4px_10px_rgba(255,255,255,0.8)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 dark:bg-gray-800 ${
                      selectedImage === image
                        ? "border-violet-500 ring-4 ring-violet-100 dark:ring-violet-900/40"
                        : "border-white/80 dark:border-gray-700"
                    }`}
                  >
                    <img
                      src={getImageUrl(image)}
                      alt={`${product.name} ${index + 1}`}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information Glass Card */}
          <div className="rounded-[2rem] border border-white/80 bg-white/65 p-6 shadow-[12px_12px_35px_rgba(130,110,85,0.10),-8px_-8px_25px_rgba(255,255,255,0.8)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.05] dark:shadow-[10px_10px_30px_rgba(0,0,0,0.25)] sm:p-9 lg:p-11">

            <p className="inline-flex rounded-full border border-violet-100 bg-violet-50/80 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-700 backdrop-blur-xl dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
              {product.category?.name || "Our Collection"}
            </p>

            <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-[#403a35] sm:text-4xl lg:text-5xl dark:text-white">
              {product.name}
            </h1>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <p className="text-3xl font-bold text-violet-700 dark:text-violet-400">
                {formatPrice(product.price)}
              </p>

              {product.originalPrice > product.price && (
                <>
                  <p className="text-xl text-stone-400 line-through dark:text-gray-500">
                    {formatPrice(product.originalPrice)}
                  </p>

                  <span className="rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                    {Math.round(
                      ((product.originalPrice - product.price) /
                        product.originalPrice) *
                        100
                    )}
                    % OFF
                  </span>
                </>
              )}
            </div>

            <div className="my-8 h-px bg-gradient-to-r from-transparent via-stone-300 to-transparent dark:via-gray-700" />

            <p className="text-base leading-8 text-stone-600 dark:text-gray-300">
              {product.description}
            </p>

            {/* Brand */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-stone-500 dark:text-gray-400">
                Brand
              </span>

              <span className="rounded-xl border border-white bg-white/70 px-4 py-2 text-sm font-bold text-stone-700 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-gray-200">
                {product.brand || "Not specified"}
              </span>
            </div>

            {/* Stock */}
            <div className="mt-6 flex items-center gap-3">
              <span
                className={`h-3 w-3 rounded-full ${
                  availableQuantity > 0
                    ? "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                    : "bg-red-500"
                }`}
              />

              <p
                className={`text-sm font-semibold ${
                  availableQuantity > 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {availableQuantity > 0
                  ? `${availableQuantity} items available`
                  : "Out of Stock"}
              </p>
            </div>

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mt-9">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-stone-800 dark:text-gray-200">
                    Select Size
                  </h3>

                  <span className="text-xs text-stone-400">
                    Choose your fit
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  {[...new Set(product.sizes)].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-14 rounded-xl border px-5 py-3 font-semibold transition-all duration-300 ${
                        selectedSize === size
                          ? "border-violet-500 bg-violet-600 text-white shadow-[0_6px_16px_rgba(124,58,237,0.25)]"
                          : "border-white bg-white/70 text-stone-700 shadow-[5px_5px_12px_rgba(130,110,85,0.08),-4px_-4px_10px_rgba(255,255,255,0.9)] hover:-translate-y-1 hover:border-violet-200 dark:border-gray-700 dark:bg-white/5 dark:text-gray-200"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mt-8">
                <h3 className="font-bold text-stone-800 dark:text-gray-200">
                  Select Color
                </h3>

                <div className="mt-4 flex flex-wrap gap-3">
                  {product.colors.map((color, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`rounded-xl border px-5 py-3 text-sm font-semibold transition-all duration-300 ${
                        selectedColor === color
                          ? "border-violet-500 bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                          : "border-white bg-white/70 text-stone-700 shadow-[5px_5px_12px_rgba(130,110,85,0.08)] hover:-translate-y-1 hover:border-violet-200 dark:border-gray-700 dark:bg-white/5 dark:text-gray-200"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mt-9">
              <label className="font-bold text-stone-800 dark:text-gray-200">
                Quantity
              </label>

              <div className="mt-4 inline-flex items-center gap-6 rounded-2xl border border-white bg-white/65 p-2 shadow-[inset_4px_4px_10px_rgba(130,110,85,0.08),inset_-4px_-4px_10px_rgba(255,255,255,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) => Math.max(1, prev - 1))
                  }
                  disabled={quantity <= 1}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white bg-white text-xl font-bold text-stone-700 shadow-md transition hover:bg-violet-100 disabled:opacity-40 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:hover:bg-violet-900"
                >
                  -
                </button>

                <span className="min-w-6 text-center text-lg font-bold">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) =>
                      Math.min(10, availableQuantity, prev + 1)
                    )
                  }
                  disabled={quantity >= Math.min(10, availableQuantity)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white bg-white text-xl font-bold text-stone-700 shadow-md transition hover:bg-violet-100 disabled:opacity-40 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:hover:bg-violet-900"
                >
                  +
                </button>
              </div>

              <p className="mt-3 text-xs text-stone-500 dark:text-gray-400">
                Maximum 10 units per product.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2">

              <button
                type="button"
                onClick={addToCart}
                disabled={availableQuantity <= 0 || addingToCart}
                className="rounded-2xl border border-violet-400/30 bg-gradient-to-r from-[#8b72c5] to-[#7054ad] px-6 py-4 font-bold text-white shadow-[0_9px_20px_rgba(112,84,173,0.25),inset_0_1px_1px_rgba(255,255,255,0.3)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_25px_rgba(112,84,173,0.35)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {addingToCart
                  ? "Adding..."
                  : availableQuantity > 0
                    ? "Add to Cart"
                    : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={addToWishlist}
                className="rounded-2xl border border-white bg-white/70 px-6 py-4 font-bold text-rose-500 shadow-[6px_6px_15px_rgba(130,110,85,0.08),-5px_-5px_12px_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-rose-200 hover:bg-rose-50 dark:border-gray-700 dark:bg-white/5 dark:hover:bg-rose-500/10"
              >
                ♡ Add to Wishlist
              </button>
            </div>

            {/* Messages */}
            {cartMessage && (
              <p
                className={`mt-5 rounded-xl border p-4 text-center text-sm font-semibold backdrop-blur-xl ${
                  cartMessage.includes("successfully")
                    ? "border-emerald-200 bg-emerald-50/80 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-400"
                    : "border-rose-200 bg-rose-50/80 text-rose-600 dark:border-rose-900 dark:bg-rose-900/20 dark:text-rose-400"
                }`}
              >
                {cartMessage}
              </p>
            )}

            {/* Trust Features */}
            <div className="mt-9 grid grid-cols-3 gap-3 border-t border-stone-200/70 pt-7 dark:border-gray-700">
              <div className="text-center">
                <span className="text-2xl">🚚</span>
                <p className="mt-2 text-xs font-semibold text-stone-600 dark:text-gray-300">
                  Easy Delivery
                </p>
              </div>

              <div className="text-center">
                <span className="text-2xl">🔒</span>
                <p className="mt-2 text-xs font-semibold text-stone-600 dark:text-gray-300">
                  Secure Payment
                </p>
              </div>

              <div className="text-center">
                <span className="text-2xl">✨</span>
                <p className="mt-2 text-xs font-semibold text-stone-600 dark:text-gray-300">
                  Quality Picks
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Customer Reviews */}
        <section className="mt-20 rounded-[2rem] border border-white/80 bg-white/60 p-6 shadow-[10px_10px_30px_rgba(130,110,85,0.08),-7px_-7px_22px_rgba(255,255,255,0.8)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:p-10">

          <div className="mb-9">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-violet-600 dark:text-violet-400">
              Your Experience Matters
            </p>

            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Customer Reviews
            </h2>

            <p className="mt-3 text-stone-500 dark:text-gray-400">
              See what customers think about this product.
            </p>
          </div>

          {/* Review Form */}
          <div className="rounded-3xl border border-white bg-white/65 p-6 shadow-[inset_4px_4px_12px_rgba(130,110,85,0.06),inset_-4px_-4px_12px_rgba(255,255,255,0.9)] backdrop-blur-xl dark:border-gray-700 dark:bg-gray-900/60 sm:p-8">

            <h3 className="text-xl font-bold">
              Write a Review
            </h3>

            <form onSubmit={handleSubmitReview} className="mt-6">
              <label className="font-semibold">
                Your Rating
              </label>

              <div className="mt-3 flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className={`text-3xl transition hover:scale-125 ${
                      star <= reviewRating
                        ? "text-amber-400"
                        : "text-stone-300 dark:text-gray-600"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <label className="mt-6 block font-semibold">
                Your Comment
              </label>

              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows="4"
                placeholder="Share your experience with this product..."
                className="mt-3 w-full rounded-2xl border border-white bg-white/80 p-5 text-stone-900 shadow-[inset_4px_4px_10px_rgba(130,110,85,0.07),inset_-4px_-4px_10px_rgba(255,255,255,0.9)] outline-none backdrop-blur-xl transition focus:border-violet-300 focus:ring-4 focus:ring-violet-100/60 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:ring-violet-900/30"
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="mt-5 rounded-2xl bg-gradient-to-r from-[#8b72c5] to-[#7054ad] px-8 py-3 font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-1 hover:shadow-violet-500/30 disabled:opacity-50"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>

            {reviewMessage && (
              <p className="mt-5 text-sm font-semibold text-violet-700 dark:text-violet-400">
                {reviewMessage}
              </p>
            )}
          </div>

          {/* Existing Reviews */}
          <div className="mt-12">
            <h3 className="text-xl font-bold">
              Customer Feedback ({reviews.length})
            </h3>

            {reviewLoading ? (
              <p className="mt-6 text-stone-500">
                Loading reviews...
              </p>
            ) : reviews.length === 0 ? (
              <p className="mt-6 text-stone-500 dark:text-gray-400">
                No reviews yet. Be the first to review this product!
              </p>
            ) : (
              <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2">
                {reviews.map((review) => (
                  <div
                    key={review._id}
                    className="rounded-3xl border border-white bg-white/65 p-6 shadow-[6px_6px_18px_rgba(130,110,85,0.07),-5px_-5px_15px_rgba(255,255,255,0.8)] backdrop-blur-xl dark:border-gray-700 dark:bg-white/[0.04]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h4 className="font-bold">
                          {review.user?.name || "Customer"}
                        </h4>

                        <p className="mt-1 text-xs text-stone-500">
                          {review.createdAt
                            ? new Date(review.createdAt).toLocaleDateString(
                                "en-IN"
                              )
                            : ""}
                        </p>
                      </div>

                      <span className="text-xl text-amber-400">
                        {"★".repeat(
                          Math.min(5, Math.max(0, Number(review.rating) || 0))
                        )}

                        <span className="text-stone-300 dark:text-gray-600">
                          {"★".repeat(
                            5 -
                              Math.min(
                                5,
                                Math.max(0, Number(review.rating) || 0)
                              )
                          )}
                        </span>
                      </span>
                    </div>

                    <p className="mt-5 leading-7 text-stone-600 dark:text-gray-300">
                      {review.comment}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleDeleteReview(review._id)}
                      className="mt-5 text-sm font-semibold text-rose-500 transition hover:text-rose-700"
                    >
                      Delete Review
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-20 pb-10">
          <div className="mb-9">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-violet-600 dark:text-violet-400">
              Discover More
            </p>

            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Related Products
            </h2>

            <p className="mt-3 text-stone-500 dark:text-gray-400">
              Explore more products from the same category.
            </p>
          </div>

          {relatedLoading ? (
            <p className="py-10 text-center text-stone-500">
              Loading related products...
            </p>
          ) : relatedProducts.length === 0 ? (
            <p className="rounded-3xl border border-white bg-white/60 py-16 text-center text-stone-500 shadow-lg backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900">
              No related products available at the moment.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
              {relatedProducts.map((relatedProduct) => {
                const relatedImage =
                  relatedProduct.image || relatedProduct.images?.[0];

                return (
                  <Link
                    to={`/products/${relatedProduct._id}`}
                    key={relatedProduct._id}
                    className="group overflow-hidden rounded-3xl border border-white/80 bg-white/65 p-3 shadow-[8px_8px_22px_rgba(130,110,85,0.08),-6px_-6px_18px_rgba(255,255,255,0.8)] backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:shadow-[12px_15px_30px_rgba(130,110,85,0.14)] dark:border-gray-700 dark:bg-white/[0.04]"
                  >
                    <div className="flex h-56 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#f5f0e9] to-[#eee8f5] dark:from-gray-800 dark:to-gray-900 sm:h-64">
                      {relatedImage ? (
                        <img
                          src={getImageUrl(relatedImage)}
                          alt={relatedProduct.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <span className="text-6xl">🛍️</span>
                      )}
                    </div>

                    <div className="p-3">
                      <h3 className="line-clamp-2 min-h-12 font-bold text-stone-800 transition group-hover:text-violet-700 dark:text-white dark:group-hover:text-violet-400">
                        {relatedProduct.name}
                      </h3>

                      <p className="mt-3 font-bold text-violet-700 dark:text-violet-400">
                        {formatPrice(relatedProduct.price)}
                      </p>

                      {relatedProduct.originalPrice >
                        relatedProduct.price && (
                        <p className="mt-1 text-sm text-stone-400 line-through">
                          {formatPrice(relatedProduct.originalPrice)}
                        </p>
                      )}

                      <p className="mt-4 text-sm font-bold text-violet-600 transition group-hover:translate-x-1 dark:text-violet-400">
                        View Product →
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
