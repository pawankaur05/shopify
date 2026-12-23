import { useEffect, useState } from "react";
import api from "../../services/Api";

const initialForm = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minimumOrderAmount: 0,
  maximumDiscount: 0,
  expiryDate: "",
  usageLimit: 100,
};

export default function ManageCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/coupons/admin/all");

      setCoupons(response.data.coupons || []);
    } catch (error) {
      console.error("Fetch coupons error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to fetch coupons."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const couponData = {
        ...form,
        code: form.code.trim().toUpperCase(),
        discountValue: Number(form.discountValue),
        minimumOrderAmount: Number(form.minimumOrderAmount),
        maximumDiscount: Number(form.maximumDiscount),
        usageLimit: Number(form.usageLimit),
        expiryDate: new Date(
          `${form.expiryDate}T23:59:59`
        ).toISOString(),
      };

      if (editingId) {
        await api.put(`/coupons/${editingId}`, couponData);
        setSuccess("Coupon updated successfully.");
      } else {
        await api.post("/coupons", couponData);
        setSuccess("Coupon created successfully.");
      }

      resetForm();
      setSuccess(
        editingId
          ? "Coupon updated successfully."
          : "Coupon created successfully."
      );

      await fetchCoupons();
    } catch (error) {
      console.error("Save coupon error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to save coupon."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (coupon) => {
    const expiry = new Date(coupon.expiryDate);

    const localExpiry = [
      expiry.getFullYear(),
      String(expiry.getMonth() + 1).padStart(2, "0"),
      String(expiry.getDate()).padStart(2, "0"),
    ].join("-");

    setForm({
      code: coupon.code,
      description: coupon.description || "",
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minimumOrderAmount: coupon.minimumOrderAmount,
      maximumDiscount: coupon.maximumDiscount,
      expiryDate: localExpiry,
      usageLimit: coupon.usageLimit,
    });

    setEditingId(coupon._id);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleToggleStatus = async (coupon) => {
    try {
      setUpdatingId(coupon._id);
      setError("");
      setSuccess("");

      await api.put(`/coupons/${coupon._id}`, {
        isActive: !coupon.isActive,
      });

      setCoupons((prev) =>
        prev.map((item) =>
          item._id === coupon._id
            ? { ...item, isActive: !item.isActive }
            : item
        )
      );

      setSuccess(
        `Coupon ${coupon.isActive ? "deactivated" : "activated"} successfully.`
      );
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to update coupon status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this coupon?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await api.delete(`/coupons/${id}`);

      setCoupons((prev) =>
        prev.filter((coupon) => coupon._id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      setSuccess("Coupon deleted successfully.");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to delete coupon."
      );
    } finally {
      setDeletingId("");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#e8e2d9] bg-white/80 px-4 py-3.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100/70 disabled:cursor-not-allowed disabled:bg-[#f3f0eb] dark:border-slate-700 dark:bg-slate-900/70 dark:text-white dark:focus:border-violet-500 dark:focus:ring-violet-900/30 dark:disabled:bg-slate-800";

  const labelClass =
    "mb-2.5 block text-sm font-semibold tracking-wide text-gray-700 dark:text-gray-200";

  const getCouponStatus = (coupon) => {
    if (!coupon.isActive) return "Inactive";

    if (new Date(coupon.expiryDate) <= new Date()) {
      return "Expired";
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return "Limit Reached";
    }

    return "Active";
  };

  const getStatusClass = (status) => {
    if (status === "Active") {
      return "border-green-200 bg-green-50 text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400";
    }

    return "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400";
  };

  const activeCoupons = coupons.filter(
    (coupon) => getCouponStatus(coupon) === "Active"
  ).length;

  return (
    <main className="min-h-screen w-full bg-[#f6f3ee] px-4 py-8 sm:px-7 lg:px-10 xl:px-14 dark:bg-[#101522]">
      <div className="mx-auto w-full max-w-[1800px]">

        {/* Header */}
        <div className="mb-9">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-violet-600">
            Store Management
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#25232b] sm:text-4xl dark:text-white">
            Manage Coupons
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Create promotional offers, manage discounts, and reward your customers.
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

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Total Coupons
            </p>

            <h3 className="mt-3 text-3xl font-bold text-gray-800 dark:text-white">
              {coupons.length}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              All created promotional codes
            </p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Active Coupons
            </p>

            <h3 className="mt-3 text-3xl font-bold text-green-600">
              {activeCoupons}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Currently available offers
            </p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(70,55,35,0.05)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80 sm:col-span-2 xl:col-span-1">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Inactive / Expired
            </p>

            <h3 className="mt-3 text-3xl font-bold text-rose-500">
              {coupons.length - activeCoupons}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              Offers not currently available
            </p>
          </div>
        </div>

        {/* Coupon Form */}
        <section className="mb-9 rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">

          <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#eee9e1] pb-5 sm:flex-row sm:items-center dark:border-slate-800">
            <div>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-2xl shadow-[5px_5px_15px_#e8e3dc,-5px_-5px_15px_#ffffff] dark:bg-slate-800 dark:shadow-none">
                ✦
              </div>

              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                {editingId ? "Edit Coupon" : "Create New Coupon"}
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {editingId
                  ? "Update the details of your promotional offer."
                  : "Set up a new discount offer for your customers."}
              </p>
            </div>

            {editingId && (
              <span className="w-fit rounded-xl bg-violet-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                Editing Mode
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

              {/* Coupon Code */}
              <div>
                <label className={labelClass}>
                  Coupon Code
                </label>

                <input
                  type="text"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="SUMMER20"
                  required
                  disabled={!!editingId}
                  className={`${inputClass} uppercase tracking-wider`}
                />

                <p className="mt-2 text-xs text-gray-400">
                  Example: SUMMER20
                </p>
              </div>

              {/* Description */}
              <div className="md:col-span-2 xl:col-span-2">
                <label className={labelClass}>
                  Description
                </label>

                <input
                  type="text"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Summer special discount"
                  className={inputClass}
                />
              </div>

              {/* Discount Type */}
              <div>
                <label className={labelClass}>
                  Discount Type
                </label>

                <select
                  name="discountType"
                  value={form.discountType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>

              {/* Discount Value */}
              <div>
                <label className={labelClass}>
                  Discount Value
                </label>

                <input
                  type="number"
                  name="discountValue"
                  value={form.discountValue}
                  onChange={handleChange}
                  placeholder={
                    form.discountType === "percentage"
                      ? "e.g. 20"
                      : "e.g. 200"
                  }
                  min="0.01"
                  max={
                    form.discountType === "percentage"
                      ? 100
                      : undefined
                  }
                  step="0.01"
                  required
                  className={inputClass}
                />
              </div>

              {/* Minimum Order */}
              <div>
                <label className={labelClass}>
                  Minimum Order Amount (₹)
                </label>

                <input
                  type="number"
                  name="minimumOrderAmount"
                  value={form.minimumOrderAmount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className={inputClass}
                />
              </div>

              {/* Maximum Discount */}
              <div>
                <label className={labelClass}>
                  Maximum Discount (₹)
                </label>

                <input
                  type="number"
                  name="maximumDiscount"
                  value={form.maximumDiscount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-gray-400">
                  Set 0 if no maximum discount is required.
                </p>
              </div>

              {/* Expiry Date */}
              <div>
                <label className={labelClass}>
                  Expiry Date
                </label>

                <input
                  type="date"
                  name="expiryDate"
                  value={form.expiryDate}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString("en-CA")}
                  required
                  className={inputClass}
                />
              </div>

              {/* Usage Limit */}
              <div>
                <label className={labelClass}>
                  Usage Limit
                </label>

                <input
                  type="number"
                  name="usageLimit"
                  value={form.usageLimit}
                  onChange={handleChange}
                  min="1"
                  required
                  className={inputClass}
                />
              </div>

            </div>

            {/* Coupon Preview */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-[#f8f5ef] p-5 dark:border-violet-900/40 dark:from-violet-950/30 dark:to-slate-800">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-violet-600 dark:text-violet-300">
                Coupon Preview
              </p>

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xl font-extrabold tracking-wider text-gray-800 dark:text-white">
                    {form.code.trim().toUpperCase() || "YOURCODE"}
                  </p>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {form.description || "Your coupon description will appear here."}
                  </p>
                </div>

                <div className="rounded-xl border border-violet-200 bg-white/80 px-5 py-3 text-center dark:border-violet-800 dark:bg-slate-900/70">
                  <p className="text-2xl font-extrabold text-violet-700 dark:text-violet-300">
                    {form.discountValue || "0"}
                    {form.discountType === "percentage" ? "%" : "₹"}
                  </p>

                  <p className="text-xs font-semibold text-gray-400">
                    DISCOUNT
                  </p>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-violet-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200/60 transition hover:-translate-y-0.5 hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50 dark:shadow-none"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Save Changes"
                  : "+ Create Coupon"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-[#e5ded3] bg-white px-7 py-3.5 text-sm font-semibold text-gray-600 transition hover:bg-[#f5f1eb] dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300 dark:hover:bg-slate-700"
                >
                  Cancel Editing
                </button>
              )}
            </div>

          </form>
        </section>

        {/* All Coupons */}
        <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">

          <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#eee9e1] pb-5 sm:flex-row sm:items-center dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                All Coupons
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Review and manage all your promotional offers.
              </p>
            </div>

            <span className="w-fit rounded-xl bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
              {coupons.length} Total Coupons
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center">
              <div className="mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Loading coupons...
              </p>
            </div>
          ) : coupons.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e8e2d9] bg-[#faf8f4] p-8 text-center dark:border-slate-700 dark:bg-slate-950/40">
              <div className="mb-4 text-5xl">🎟️</div>

              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200">
                No Coupons Found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-gray-400">
                Create your first coupon to start offering discounts to your customers.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#eee9e1] dark:border-slate-700">
              <table className="w-full min-w-[950px] text-left">

                <thead className="bg-[#f7f4ef] dark:bg-slate-800/80">
                  <tr>
                    {[
                      "Coupon Details",
                      "Discount",
                      "Expiry Date",
                      "Usage",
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
                  {coupons.map((coupon) => {
                    const status = getCouponStatus(coupon);

                    return (
                      <tr
                        key={coupon._id}
                        className="transition hover:bg-violet-50/40 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-5">
                          <p className="font-extrabold tracking-wider text-gray-800 dark:text-white">
                            {coupon.code}
                          </p>

                          <p className="mt-1 max-w-[240px] truncate text-xs text-gray-400">
                            {coupon.description || "No description"}
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <span className="rounded-lg bg-violet-50 px-3 py-2 text-sm font-bold text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                            {coupon.discountType === "percentage"
                              ? `${coupon.discountValue}%`
                              : `₹${coupon.discountValue}`}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-sm font-medium text-gray-600 dark:text-gray-300">
                          {new Date(
                            coupon.expiryDate
                          ).toLocaleDateString("en-IN")}
                        </td>

                        <td className="px-5 py-5">
                          <div className="min-w-[110px]">
                            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                              {coupon.usedCount} / {coupon.usageLimit}
                            </p>

                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-700">
                              <div
                                className="h-full rounded-full bg-violet-500"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    (coupon.usedCount / coupon.usageLimit) * 100
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <span
                            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusClass(status)}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(coupon)}
                              className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 transition hover:bg-blue-100 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-400"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleStatus(coupon)}
                              disabled={updatingId === coupon._id}
                              className="rounded-lg border border-[#e8e2d9] bg-white px-3 py-2 text-xs font-bold text-gray-600 transition hover:border-violet-300 hover:text-violet-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300"
                            >
                              {updatingId === coupon._id
                                ? "Updating..."
                                : coupon.isActive
                                ? "Deactivate"
                                : "Activate"}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(coupon._id)}
                              disabled={deletingId === coupon._id}
                              className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
                            >
                              {deletingId === coupon._id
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
        </section>

      </div>
    </main>
  );
}