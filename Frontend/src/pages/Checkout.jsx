
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Address from "../components/Address";
import api from "../services/Api";

const initialPaymentMethod = "COD";

export default function Checkout() {
  const navigate = useNavigate();

  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [cart, setCart] = useState([]);
  const [coupons, setCoupons] = useState([]);

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState(initialPaymentMethod);

  const [loading, setLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(true);

  const [error, setError] = useState("");
  const [couponMessage, setCouponMessage] = useState("");

  // Fetch cart and available coupons
  useEffect(() => {
    const fetchCheckoutData = async () => {
      try {
        setCartLoading(true);

        const [cartResponse, couponResponse] = await Promise.all([
          api.get("/cart"),
          api.get("/coupons"),
        ]);

        setCart(cartResponse.data.cart?.items || []);
        setCoupons(couponResponse.data.coupons || []);
      } catch (error) {
        console.error("Checkout Data Error:", error);

        setError(
          error.response?.data?.message ||
            "Unable to load checkout information."
        );
      } finally {
        setCartLoading(false);
      }
    };

    fetchCheckoutData();
  }, []);

  // Calculate subtotal
  const subtotal = cart.reduce((total, item) => {
    return total + item.product.price * item.quantity;
  }, 0);

  // Calculate shipping
  const shippingCharge =
    subtotal >= 1000 ? 0 : subtotal > 0 ? 100 : 0;

  // Calculate discount
  const discount = appliedCoupon?.discount || 0;

  // Final amount
  const totalAmount = Math.max(
    0,
    subtotal + shippingCharge - discount
  );

  // Apply coupon
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    if (subtotal <= 0) {
      setCouponMessage("Your cart is empty.");
      return;
    }

    try {
      setCouponMessage("");

      const response = await api.post("/coupons/validate", {
        code: couponCode.trim().toUpperCase(),
        orderAmount: subtotal,
      });

      setAppliedCoupon({
        code: response.data.couponCode,
        discount: response.data.discount,
      });

      setCouponCode(response.data.couponCode);

      setCouponMessage("Coupon applied successfully!");
    } catch (error) {
      setAppliedCoupon(null);

      setCouponMessage(
        error.response?.data?.message ||
          "Unable to apply coupon."
      );
    }
  };

  // Remove coupon
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponMessage("Coupon removed.");
  };

  // Handle checkout
  const handleCheckout = async () => {
    if (!selectedAddressId) {
      setError("Please select a delivery address.");
      return;
    }

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Cash on Delivery
      if (paymentMethod === "COD") {
        const response = await api.post("/orders/cod", {
          addressId: selectedAddressId,
          couponCode: appliedCoupon?.code || "",
        });

        console.log("Created COD Order:", response.data.order);

        navigate("/order-success", {
          state: {
            order: response.data.order,
          },
        });

        return;
      }

      // Online Payment
      if (paymentMethod === "ONLINE") {
        navigate("/payment", {
          state: {
            addressId: selectedAddressId,
            couponCode: appliedCoupon?.code || "",
          },
        });
      }
    } catch (error) {
      console.error("Checkout Error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to proceed with checkout. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Loading State
  if (cartLoading) {
    return (
      <div className="min-h-screen bg-[#f6f3ee] py-32 text-center dark:bg-gray-950">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-violet-100 border-t-violet-500" />

        <h2 className="mt-6 font-semibold text-stone-700 dark:text-white">
          Preparing your checkout...
        </h2>
      </div>
    );
  }

  return (
    <main className="min-h-screen w-full overflow-hidden bg-[#f6f3ee] px-4 py-10 text-[#403a35] transition-colors duration-300 dark:bg-[#15151c] dark:text-white sm:px-7 lg:px-10 xl:px-14">

      {/* Background Decorative Elements */}
      <div className="pointer-events-none fixed left-0 top-40 -z-0 h-72 w-72 rounded-full bg-[#e9dcff]/40 blur-[100px]" />

      <div className="pointer-events-none fixed right-0 top-96 -z-0 h-72 w-72 rounded-full bg-[#f2e3ce]/50 blur-[100px]" />

      <div className="relative z-10 mx-auto w-full max-w-[1800px]">

        {/* Page Heading */}
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-violet-600 dark:text-violet-400">
            Almost Yours
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#403a35] sm:text-5xl dark:text-white">
            Checkout
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-stone-500 dark:text-gray-400">
            Select your delivery address, apply your favourite coupon and
            complete your order with a secure checkout experience.
          </p>
        </div>

        {/* Checkout Layout */}
        <div className="grid grid-cols-1 items-start gap-7 xl:grid-cols-[minmax(0,1.65fr)_minmax(360px,0.85fr)] xl:gap-10">

          {/* Delivery Address */}
          <section className="rounded-[2rem] border border-white/80 bg-white/65 p-5 shadow-[12px_12px_35px_rgba(130,110,85,0.10),-8px_-8px_25px_rgba(255,255,255,0.8)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[10px_10px_30px_rgba(0,0,0,0.25)] sm:p-8 lg:p-10">

            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">
                Step 01
              </p>

              <h2 className="mt-3 text-2xl font-bold text-stone-800 dark:text-white sm:text-3xl">
                Delivery Address
              </h2>

              <p className="mt-2 text-sm text-stone-500 dark:text-gray-400">
                Choose where you would like your order delivered.
              </p>
            </div>

            <div className="rounded-3xl border border-white bg-white/50 p-3 shadow-[inset_4px_4px_12px_rgba(130,110,85,0.05),inset_-4px_-4px_12px_rgba(255,255,255,0.9)] backdrop-blur-xl dark:border-gray-700 dark:bg-gray-900/50 sm:p-5">
              <Address
                selectedAddressId={selectedAddressId}
                setSelectedAddressId={setSelectedAddressId}
              />
            </div>

            {selectedAddressId && (
              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm font-semibold text-emerald-700 backdrop-blur-xl dark:border-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-400">
                <span className="text-xl">✓</span>
                Delivery address selected successfully.
              </div>
            )}
          </section>

          {/* Order Summary */}
          <aside className="rounded-[2rem] border border-white/80 bg-white/70 p-6 shadow-[12px_12px_35px_rgba(130,110,85,0.10),-8px_-8px_25px_rgba(255,255,255,0.8)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.05] dark:shadow-[10px_10px_30px_rgba(0,0,0,0.25)] sm:p-8 xl:sticky xl:top-32">

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">
                Step 02
              </p>

              <h2 className="mt-3 text-2xl font-bold text-stone-800 dark:text-white">
                Order Summary
              </h2>
            </div>

            {/* Cart Products */}
            <div className="mt-7 space-y-4">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-start justify-between gap-4 rounded-2xl border border-white bg-white/65 p-4 shadow-[5px_5px_14px_rgba(130,110,85,0.06),-4px_-4px_12px_rgba(255,255,255,0.8)] backdrop-blur-xl dark:border-gray-700 dark:bg-white/[0.04]"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold leading-6 text-stone-800 dark:text-gray-200">
                        {item.product.name}
                      </p>

                      <p className="mt-2 text-xs text-stone-500 dark:text-gray-400">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <span className="shrink-0 font-bold text-stone-800 dark:text-white">
                      ₹
                      {(
                        item.product.price * item.quantity
                      ).toFixed(2)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="rounded-2xl bg-stone-100/70 p-5 text-center text-sm text-stone-500 dark:bg-gray-800 dark:text-gray-400">
                  Your cart is empty.
                </p>
              )}
            </div>

            {/* Available Coupons */}
            <div className="mt-8 border-t border-stone-200/80 pt-7 dark:border-gray-700">

              <div className="flex items-center justify-between gap-3">
                <h3 className="font-bold text-stone-800 dark:text-white">
                  Available Coupons
                </h3>

                <span className="text-xl">🎟️</span>
              </div>

              {coupons.length > 0 ? (
                <div className="mt-5 max-h-72 space-y-3 overflow-y-auto pr-1">

                  {coupons.map((coupon) => (
                    <div
                      key={coupon._id}
                      className="rounded-2xl border border-dashed border-violet-300 bg-gradient-to-r from-violet-50/90 to-white/80 p-4 shadow-[5px_5px_12px_rgba(130,110,85,0.06)] backdrop-blur-xl dark:border-violet-500/30 dark:from-violet-500/10 dark:to-gray-900"
                    >
                      <div className="flex items-center justify-between gap-3">

                        <span className="rounded-lg bg-white/80 px-3 py-2 font-bold tracking-wider text-violet-700 shadow-sm dark:bg-gray-800 dark:text-violet-300">
                          {coupon.code}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            setCouponCode(coupon.code);
                            setCouponMessage("");
                          }}
                          className="text-sm font-bold text-violet-700 transition hover:text-violet-900 hover:underline dark:text-violet-300"
                        >
                          Use Coupon
                        </button>
                      </div>

                      <p className="mt-3 text-sm text-stone-600 dark:text-gray-300">
                        {coupon.description}
                      </p>

                      <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        {coupon.discountType === "percentage"
                          ? `${coupon.discountValue}% OFF`
                          : `₹${coupon.discountValue} OFF`}
                      </p>

                      {coupon.minimumOrderAmount > 0 && (
                        <p className="mt-2 text-xs text-stone-500 dark:text-gray-400">
                          Minimum order: ₹{coupon.minimumOrderAmount}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-stone-500 dark:text-gray-400">
                        Expires:{" "}
                        {new Date(coupon.expiryDate).toLocaleDateString(
                          "en-IN"
                        )}
                      </p>
                    </div>
                  ))}

                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-stone-100/70 p-4 text-sm text-stone-500 dark:bg-gray-800 dark:text-gray-400">
                  No coupons are currently available.
                </p>
              )}
            </div>

            {/* Coupon Input */}
            <div className="mt-6">
              <label className="text-sm font-bold text-stone-700 dark:text-gray-200">
                Enter Coupon Code
              </label>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter coupon code"
                  disabled={!!appliedCoupon}
                  className="min-w-0 flex-1 rounded-xl border border-white bg-white/80 px-4 py-3 text-sm text-stone-800 shadow-[inset_3px_3px_8px_rgba(130,110,85,0.06),inset_-3px_-3px_8px_rgba(255,255,255,0.9)] outline-none backdrop-blur-xl transition placeholder:text-stone-400 focus:border-violet-300 focus:ring-4 focus:ring-violet-100/60 disabled:opacity-70 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-violet-900/30"
                />

                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="rounded-xl bg-rose-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-600"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:bg-violet-700"
                  >
                    Apply
                  </button>
                )}
              </div>

              {couponMessage && (
                <p
                  className={`mt-3 text-sm font-semibold ${
                    couponMessage.includes("successfully") ||
                    couponMessage.includes("removed")
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {couponMessage}
                </p>
              )}
            </div>

            {/* Price Details */}
            <div className="mt-8 space-y-4 rounded-2xl border border-white bg-white/60 p-5 shadow-[inset_4px_4px_12px_rgba(130,110,85,0.05),inset_-4px_-4px_12px_rgba(255,255,255,0.9)] backdrop-blur-xl dark:border-gray-700 dark:bg-gray-900/60">

              <div className="flex justify-between text-sm">
                <span className="text-stone-500 dark:text-gray-400">
                  Subtotal
                </span>

                <span className="font-semibold">
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-stone-500 dark:text-gray-400">
                  Shipping
                </span>

                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {shippingCharge === 0
                    ? "FREE"
                    : `₹${shippingCharge.toFixed(2)}`}
                </span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-sm text-emerald-600 dark:text-emerald-400">
                  <span>
                    Discount ({appliedCoupon.code})
                  </span>

                  <span className="font-semibold">
                    -₹{discount.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="border-t border-stone-200 pt-4 dark:border-gray-700">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-lg font-bold text-stone-800 dark:text-white">
                    Total Amount
                  </span>

                  <span className="text-2xl font-bold text-violet-700 dark:text-violet-400">
                    ₹{totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="mt-8 border-t border-stone-200/80 pt-7 dark:border-gray-700">

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">
                Step 03
              </p>

              <h3 className="mt-3 text-xl font-bold text-stone-800 dark:text-white">
                Payment Method
              </h3>

              <div className="mt-5 space-y-3">

                {/* COD */}
                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition-all duration-300 ${
                    paymentMethod === "COD"
                      ? "border-violet-400 bg-violet-50/80 shadow-[0_5px_16px_rgba(124,58,237,0.10)] dark:border-violet-500 dark:bg-violet-500/10"
                      : "border-white bg-white/60 shadow-[5px_5px_12px_rgba(130,110,85,0.06)] hover:border-violet-200 dark:border-gray-700 dark:bg-white/[0.03]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="h-5 w-5 accent-violet-600"
                  />

                  <div className="min-w-0">
                    <p className="font-bold text-stone-800 dark:text-white">
                      Cash on Delivery
                    </p>

                    <p className="mt-1 text-xs text-stone-500 dark:text-gray-400">
                      Pay when your order arrives.
                    </p>
                  </div>

                  <span className="ml-auto text-2xl">💵</span>
                </label>

                {/* Online Payment */}
                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition-all duration-300 ${
                    paymentMethod === "ONLINE"
                      ? "border-violet-400 bg-violet-50/80 shadow-[0_5px_16px_rgba(124,58,237,0.10)] dark:border-violet-500 dark:bg-violet-500/10"
                      : "border-white bg-white/60 shadow-[5px_5px_12px_rgba(130,110,85,0.06)] hover:border-violet-200 dark:border-gray-700 dark:bg-white/[0.03]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="ONLINE"
                    checked={paymentMethod === "ONLINE"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="h-5 w-5 accent-violet-600"
                  />

                  <div className="min-w-0">
                    <p className="font-bold text-stone-800 dark:text-white">
                      Pay Online
                    </p>

                    <p className="mt-1 text-xs leading-5 text-stone-500 dark:text-gray-400">
                      UPI, Debit Card, Credit Card and Net Banking.
                    </p>
                  </div>

                  <span className="ml-auto text-2xl">💳</span>
                </label>

              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="mt-6 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-900/20 dark:text-rose-400">
                {error}
              </p>
            )}

            {/* Checkout Button */}
            <button
              type="button"
              onClick={handleCheckout}
              disabled={loading || !selectedAddressId || cart.length === 0}
              className="mt-7 w-full rounded-2xl border border-violet-400/30 bg-gradient-to-r from-[#8b72c5] to-[#7054ad] px-6 py-4 font-bold text-white shadow-[0_9px_20px_rgba(112,84,173,0.25),inset_0_1px_1px_rgba(255,255,255,0.3)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_25px_rgba(112,84,173,0.35)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : paymentMethod === "COD"
                  ? "Place Order →"
                  : "Continue to Payment →"}
            </button>

            <p className="mt-4 text-center text-xs text-stone-500 dark:text-gray-400">
              🔒 Your checkout information is securely processed.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
