import { useLocation, useParams, Link } from "react-router-dom";

import {
  CheckCircle2,
  Package,
  ShoppingBag,
  ArrowRight,
  CalendarDays,
  CreditCard,
  Truck,
} from "lucide-react";
import { getBackendAssetUrl } from "../services/BackendUrl";

// ================= PRICE FORMAT =================

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);
};

// ================= DATE FORMAT =================

const formatDate = (date) => {
  if (!date) return "Just now";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

// ================= IMAGE URL =================

const getImageUrl = (product) => {
  const image = product?.image || product?.images?.[0];

  if (!image) return "";

  return getBackendAssetUrl(image);
};

// ================= THANK YOU PAGE =================

export default function ThankYou() {
  const location = useLocation();
  const { id } = useParams();

  const order = location.state?.order || {};

  const orderId = order._id || id || "Confirmed";
  const orderItems = order.items || [];

  const totalAmount = order.totalAmount || 0;

  const paymentMethod = order.paymentMethod || "Not specified";
  const paymentStatus = order.paymentStatus || "Pending";

  return (
    <div className="min-h-screen bg-[#FAFAFC] dark:bg-[#111116] px-4 py-12 transition-colors duration-300">

      <div className="max-w-5xl mx-auto">

        {/* SUCCESS CARD */}

        <div className="relative overflow-hidden rounded-[35px] bg-white dark:bg-white/[0.04] backdrop-blur-2xl border border-[#EEEAF1] dark:border-white/10 shadow-[0_15px_50px_rgba(120,100,140,0.08)] dark:shadow-[12px_12px_35px_rgba(0,0,0,0.3)]">

          {/* DECORATIVE BACKGROUND */}

          <div className="absolute -top-24 -right-20 w-72 h-72 bg-[#FCEEF1]/80 dark:bg-[#9b7187]/10 rounded-full blur-3xl" />

          <div className="absolute -bottom-24 -left-20 w-72 h-72 bg-[#F0EDFA]/80 dark:bg-[#8b79ad]/10 rounded-full blur-3xl" />

          <div className="relative z-10 p-6 sm:p-10 lg:p-14">

            {/* SUCCESS ICON */}

            <div className="flex justify-center mb-7">

              <div className="relative">

                <div className="absolute inset-0 rounded-full bg-[#EADCF3] blur-xl opacity-60 animate-pulse" />

                <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[#FCEEF1] to-[#EADCF3] flex items-center justify-center shadow-[inset_4px_4px_10px_rgba(255,255,255,0.8),8px_8px_20px_rgba(150,120,160,0.12)]">

                  <CheckCircle2
                    size={55}
                    strokeWidth={1.7}
                    className="text-[#A47791]"
                  />

                </div>

              </div>

            </div>

            {/* HEADING */}

            <div className="text-center mb-10">

              <p className="text-xs tracking-[0.35em] uppercase text-[#B68A9B] dark:text-[#c99eae] font-semibold mb-4">
                Order Confirmed
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif text-[#494052] dark:text-[#f4e9e4] mb-5">
                Thank You!
              </h1>

              <p className="text-[#827B89] dark:text-gray-400 max-w-xl mx-auto leading-7">
                Your order has been placed successfully. We truly appreciate
                your purchase and are getting everything ready for you.
              </p>

            </div>

            {/* ORDER DETAILS */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">

              {/* ORDER ID */}

              <div className="rounded-2xl bg-[#F8F5FA] dark:bg-white/[0.05] border border-[#EEEAF1] dark:border-white/10 p-5">

                <div className="flex items-center gap-3 mb-3">

                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-white/10 flex items-center justify-center shadow-sm">

                    <Package className="text-[#B68A9B]" size={20} />

                  </div>

                  <span className="text-sm text-[#827B89] dark:text-gray-400">
                    Order ID
                  </span>

                </div>

                <p className="font-semibold text-[#494052] dark:text-white break-all">
                  #{orderId}
                </p>

              </div>

              {/* ORDER DATE */}

              <div className="rounded-2xl bg-[#F8F5FA] dark:bg-white/[0.05] border border-[#EEEAF1] dark:border-white/10 p-5">

                <div className="flex items-center gap-3 mb-3">

                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-white/10 flex items-center justify-center shadow-sm">

                    <CalendarDays className="text-[#B68A9B]" size={20} />

                  </div>

                  <span className="text-sm text-[#827B89] dark:text-gray-400">
                    Order Date
                  </span>

                </div>

                <p className="font-semibold text-[#494052] dark:text-white">
                  {formatDate(order.createdAt)}
                </p>

              </div>

              {/* PAYMENT STATUS */}

              <div className="rounded-2xl bg-[#F8F5FA] dark:bg-white/[0.05] border border-[#EEEAF1] dark:border-white/10 p-5">

                <div className="flex items-center gap-3 mb-3">

                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-white/10 flex items-center justify-center shadow-sm">

                    <CreditCard className="text-[#B68A9B]" size={20} />

                  </div>

                  <span className="text-sm text-[#827B89] dark:text-gray-400">
                    Payment Status
                  </span>

                </div>

                <p className="font-semibold text-[#494052] dark:text-white capitalize">
                  {paymentStatus}
                </p>

              </div>

            </div>

            {/* PURCHASED PRODUCTS */}

            <div className="mb-10">

              <div className="flex items-center gap-3 mb-6">

                <div className="w-11 h-11 rounded-xl bg-[#FCEEF1] dark:bg-white/10 flex items-center justify-center">

                  <ShoppingBag
                    size={21}
                    className="text-[#A47791] dark:text-[#d8b9d1]"
                  />

                </div>

                <div>

                  <h2 className="text-xl font-semibold text-[#494052] dark:text-white">
                    Your Order
                  </h2>

                  <p className="text-sm text-[#827B89] dark:text-gray-400">
                    {orderItems.length} product(s) purchased
                  </p>

                </div>

              </div>

              {orderItems.length > 0 ? (

                <div className="space-y-4">

                  {orderItems.map((item, index) => {

                    const productImage = getImageUrl(item);

                    return (

                      <div
                        key={item._id || index}
                        className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-[#FCFAFD] dark:bg-white/[0.04] border border-[#EEEAF1] dark:border-white/10 hover:shadow-[0_8px_25px_rgba(120,100,140,0.06)] transition-all duration-300"
                      >

                        {/* PRODUCT IMAGE */}

                        <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#F0EDFA] dark:bg-white/10 flex-shrink-0">

                          {productImage ? (

                            <img
                              src={productImage}
                              alt={item.name || "Product"}
                              className="w-full h-full object-cover"
                            />

                          ) : (

                            <div className="w-full h-full flex items-center justify-center">

                              <ShoppingBag
                                size={30}
                                className="text-[#B68A9B]"
                              />

                            </div>

                          )}

                        </div>

                        {/* PRODUCT INFORMATION */}

                        <div className="flex-1">

                          <h3 className="font-semibold text-[#494052] dark:text-white text-lg">
                            {item.name || item.product?.name || "Product"}
                          </h3>

                          <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2 text-sm text-[#827B89] dark:text-gray-400">

                            <span>
                              Quantity: {item.quantity || 1}
                            </span>

                            {item.selectedSize && (
                              <span>
                                Size: {item.selectedSize}
                              </span>
                            )}

                            {item.selectedColor && (
                              <span>
                                Colour: {item.selectedColor}
                              </span>
                            )}

                          </div>

                        </div>

                        {/* PRICE */}

                        <div className="sm:text-right">

                          <p className="text-xs text-[#A29AA8] dark:text-gray-400 mb-1">
                            Subtotal
                          </p>

                          <p className="font-bold text-lg text-[#A47791] dark:text-[#e8c9e5]">

                            {formatPrice(
                              (item.price || 0) * (item.quantity || 1)
                            )}

                          </p>

                        </div>

                      </div>

                    );

                  })}

                </div>

              ) : (

                <div className="rounded-2xl bg-[#F8F5FA] dark:bg-white/[0.04] border border-[#EEEAF1] dark:border-white/10 p-7 text-center">

                  <Package
                    size={35}
                    className="mx-auto mb-3 text-[#B68A9B]"
                  />

                  <p className="text-[#827B89] dark:text-gray-400">
                    Your order was successful. Visit your account to view
                    the complete order details.
                  </p>

                </div>

              )}

            </div>

            {/* PAYMENT SUMMARY */}

            <div className="rounded-2xl bg-gradient-to-br from-[#FCEEF1] via-[#F8F5FA] to-[#F0EDFA] dark:from-white/[0.07] dark:to-white/[0.03] border border-[#EEEAF1] dark:border-white/10 p-6 mb-10">

              <h2 className="text-lg font-semibold text-[#494052] dark:text-white mb-5">
                Payment Summary
              </h2>

              <div className="flex justify-between gap-4 text-sm mb-4">

                <span className="text-[#827B89] dark:text-gray-400">
                  Payment Method
                </span>

                <span className="font-medium text-[#494052] dark:text-white capitalize">
                  {paymentMethod}
                </span>

              </div>

              <div className="flex justify-between gap-4 text-sm mb-4">

                <span className="text-[#827B89] dark:text-gray-400">
                  Payment Status
                </span>

                <span className="font-medium text-[#494052] dark:text-white capitalize">
                  {paymentStatus}
                </span>

              </div>

              <div className="border-t border-[#E5DCEB] dark:border-white/10 my-4" />

              <div className="flex justify-between items-center gap-4">

                <span className="font-semibold text-[#494052] dark:text-white">
                  Total Amount
                </span>

                <span className="text-2xl font-bold text-[#A47791] dark:text-[#e8c9e5]">
                  {formatPrice(totalAmount)}
                </span>

              </div>

            </div>

            {/* DELIVERY MESSAGE */}

            <div className="flex items-start gap-4 p-5 rounded-2xl bg-[#FCFAFD] dark:bg-white/[0.04] border border-[#EEEAF1] dark:border-white/10 mb-10">

              <div className="w-11 h-11 rounded-xl bg-[#F0EDFA] dark:bg-white/10 flex items-center justify-center flex-shrink-0">

                <Truck
                  size={22}
                  className="text-[#9B83B5] dark:text-[#d8b9d1]"
                />

              </div>

              <div>

                <h3 className="font-semibold text-[#494052] dark:text-white mb-1">
                  What's Next?
                </h3>

                <p className="text-sm text-[#827B89] dark:text-gray-400 leading-6">
                  You can track your order and check its latest status from
                  your Account page.
                </p>

              </div>

            </div>

            {/* ACTION BUTTONS */}

            <div className="flex flex-col sm:flex-row gap-4">

              <Link
                to="/account"
                className="flex-1 flex items-center justify-center gap-3 px-7 py-4 rounded-2xl bg-gradient-to-r from-[#B68A9B] to-[#A58AB8] hover:from-[#A77A8D] hover:to-[#9276A8] text-white font-semibold shadow-[5px_5px_15px_rgba(150,110,150,0.16)] transition-all duration-300 hover:-translate-y-1"
              >

                <Package size={19} />

                View My Orders

                <ArrowRight size={18} />

              </Link>

              <Link
                to="/shop"
                className="flex-1 flex items-center justify-center gap-3 px-7 py-4 rounded-2xl bg-white dark:bg-white/[0.06] border border-[#E9E2ED] dark:border-white/10 text-[#765D78] dark:text-white font-semibold shadow-[0_5px_15px_rgba(120,100,140,0.06)] hover:bg-[#F8F5FA] dark:hover:bg-white/10 transition-all duration-300 hover:-translate-y-1"
              >

                <ShoppingBag size={19} />

                Continue Shopping

              </Link>

            </div>

            {/* FOOTER */}

            <div className="text-center mt-10">

              <p className="text-sm text-[#A29AA8] dark:text-gray-500">
                Thank you for shopping with us. We hope to see you again!
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}