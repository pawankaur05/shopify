import { useEffect, useState } from "react";
import api from "../../services/Api";
import { getBackendAssetUrl } from "../../services/BackendUrl";

export default function ManageReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reviews/admin/all");

      setReviews(response.data.reviews || []);
    } catch (error) {
      console.error("Fetch Reviews Error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to fetch reviews."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleDeleteReview = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await api.delete(`/reviews/${id}`);

      setReviews((previousReviews) =>
        previousReviews.filter(
          (review) => review._id !== id
        )
      );

      setSuccess("Review deleted successfully.");
    } catch (error) {
      console.error("Delete Review Error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to delete review."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const renderStars = (rating) => {
    const value = Math.max(
      0,
      Math.min(5, Number(rating) || 0)
    );

    return (
      <span className="whitespace-nowrap text-amber-400">
        {"★".repeat(value)}
        <span className="text-gray-300 dark:text-slate-600">
          {"★".repeat(5 - value)}
        </span>
      </span>
    );
  };

  const filteredReviews = reviews.filter((review) => {
    const query = searchQuery.toLowerCase().trim();

    if (!query) return true;

    const customer =
      review.user?.name?.toLowerCase() || "";

    const email =
      review.user?.email?.toLowerCase() || "";

    const product =
      review.product?.name?.toLowerCase() || "";

    const comment =
      review.comment?.toLowerCase() || "";

    return (
      customer.includes(query) ||
      email.includes(query) ||
      product.includes(query) ||
      comment.includes(query)
    );
  });

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) =>
              total + (Number(review.rating) || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const fiveStarReviews = reviews.filter(
    (review) => Number(review.rating) === 5
  ).length;

  const lowRatedReviews = reviews.filter(
    (review) => Number(review.rating) <= 2
  ).length;

  const getImageUrl = (image) => {
    if (!image || typeof image !== "string") {
      return "";
    }

    if (image.startsWith("http")) {
      return image;
    }

    return getBackendAssetUrl(image);
  };

  return (
    <main className="min-h-screen w-full bg-[#f6f3ee] px-4 py-8 sm:px-7 lg:px-10 xl:px-14 dark:bg-[#101522]">
      <div className="mx-auto w-full max-w-[1800px]">

        {/* Header */}
        <div className="mb-9 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-violet-600">
              Customer Experience
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-[#25232b] sm:text-4xl dark:text-white">
              Manage Reviews
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Monitor customer feedback and manage product reviews.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchReviews}
            disabled={loading}
            className="w-fit rounded-xl border border-[#e5ded3] bg-white/80 px-5 py-3 text-sm font-bold text-gray-600 transition hover:border-violet-300 hover:text-violet-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900/70 dark:text-gray-300"
          >
            ↻ Refresh Reviews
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

          {/* Total Reviews */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Reviews
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-xl dark:bg-violet-950/40">
                💬
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-gray-800 dark:text-white">
              {reviews.length}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Customer reviews received
            </p>
          </div>

          {/* Average Rating */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Average Rating
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-xl dark:bg-amber-950/40">
                ⭐
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-amber-500">
              {averageRating}
              <span className="ml-1 text-base text-gray-400">
                / 5
              </span>
            </h3>

            <div className="mt-2">
              {renderStars(Math.round(Number(averageRating)))}
            </div>
          </div>

          {/* Five Star Reviews */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Five Star Reviews
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-xl dark:bg-green-950/40">
                🏆
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-green-600">
              {fiveStarReviews}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Excellent customer feedback
            </p>
          </div>

          {/* Low Ratings */}
          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Low Ratings
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-xl dark:bg-red-950/40">
                ⚠️
              </span>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-red-500">
              {lowRatedReviews}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Reviews rated 1 or 2 stars
            </p>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">

          <div className="mb-7 flex flex-col justify-between gap-5 border-b border-[#eee9e1] pb-5 lg:flex-row lg:items-center dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                Customer Feedback
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Review customer ratings, comments, and product feedback.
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
                  placeholder="Search customer, product, comment..."
                  className="w-full rounded-xl border border-[#e5ded3] bg-white/80 py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-violet-900/30"
                />
              </div>

              <span className="flex items-center justify-center rounded-xl bg-violet-50 px-4 py-3 text-sm font-bold text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                {filteredReviews.length} Reviews
              </span>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center">
              <div className="mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Loading customer reviews...
              </p>
            </div>
          ) : error && reviews.length === 0 ? (
            <div className="flex min-h-[200px] items-center justify-center text-sm text-gray-500 dark:text-gray-400">
              Unable to display reviews.
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e8e2d9] bg-[#faf8f4] p-8 text-center dark:border-slate-700 dark:bg-slate-950/40">
              <div className="mb-4 text-5xl">💬</div>

              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200">
                {searchQuery
                  ? "No Matching Reviews"
                  : "No Reviews Yet"}
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                {searchQuery
                  ? "Try searching with another customer or product name."
                  : "Customer reviews will appear here when they are submitted."}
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
              <table className="w-full min-w-[1100px] text-left">

                <thead className="bg-[#f7f4ef] dark:bg-slate-800/80">
                  <tr>
                    {[
                      "Customer",
                      "Product",
                      "Rating",
                      "Comment",
                      "Date",
                      "Action",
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
                  {filteredReviews.map((review) => (
                    <tr
                      key={review._id}
                      className="transition hover:bg-violet-50/40 dark:hover:bg-slate-800/40"
                    >
                      {/* Customer */}
                      <td className="px-5 py-5">
                        <div className="min-w-[180px]">
                          <p className="font-bold text-gray-800 dark:text-white">
                            {review.user?.name || "Unknown User"}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {review.user?.email || "No email available"}
                          </p>
                        </div>
                      </td>

                      {/* Product */}
                      <td className="px-5 py-5">
                        <div className="flex min-w-[220px] items-center gap-3">
                          {review.product?.image ? (
                            <img
                              src={getImageUrl(review.product.image)}
                              alt={review.product?.name || "Product"}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.style.display = "none";
                                e.currentTarget.nextElementSibling.style.display = "flex";
                              }}
                              className="h-14 w-14 shrink-0 rounded-xl border border-[#eee9e1] object-cover dark:border-slate-700"
                            />
                          ) : null}

                          <div
                            style={{
                              display: review.product?.image
                                ? "none"
                                : "flex",
                            }}
                            className="h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#f4f1eb] text-xl dark:bg-slate-800"
                          >
                            📦
                          </div>

                          <span className="max-w-[180px] font-semibold text-gray-700 dark:text-gray-200">
                            {review.product?.name || "Deleted Product"}
                          </span>
                        </div>
                      </td>

                      {/* Rating */}
                      <td className="px-5 py-5">
                        <div className="min-w-[120px]">
                          {renderStars(review.rating)}

                          <p className="mt-1 text-xs font-semibold text-gray-400">
                            {review.rating}/5 Rating
                          </p>
                        </div>
                      </td>

                      {/* Comment */}
                      <td className="px-5 py-5">
                        <p className="max-w-[280px] whitespace-normal break-words text-sm leading-6 text-gray-600 dark:text-gray-300">
                          {review.comment || "No comment provided."}
                        </p>
                      </td>

                      {/* Date */}
                      <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-500 dark:text-gray-400">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "—"}
                      </td>

                      {/* Action */}
                      <td className="px-5 py-5">
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteReview(review._id)
                          }
                          disabled={deletingId === review._id}
                          className="rounded-lg border border-red-100 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
                        >
                          {deletingId === review._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          {!loading && !error && filteredReviews.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
              <p>
                Showing {filteredReviews.length} of {reviews.length} reviews
              </p>

              <p>
                Customer Feedback Management
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}