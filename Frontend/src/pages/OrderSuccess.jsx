import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function OrderSuccess() {
  const location = useLocation();
  const navigate = useNavigate();

  const order = location.state?.order;

  const isPaid = order?.paymentStatus === "Paid";

  // Redirect to Thank You page after 2 seconds
  useEffect(() => {
    if (!order) return;

    const timer = setTimeout(() => {
      navigate("/thank-you", {
        replace: true,
        state: {
          order: order,
        },
      });
    }, 2000);

    // Clear timer when component unmounts
    return () => clearTimeout(timer);

  }, [order, navigate]);

  if (!order) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-white px-6 py-12 dark:bg-gray-950">
        <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-10 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">

          <h1 className="text-3xl font-bold text-stone-900 dark:text-white">
            Order Details Unavailable
          </h1>

          <p className="mt-4 text-stone-600 dark:text-gray-400">
            Please check your order history.
          </p>

          <Link
            to="/account"
            className="mt-8 inline-block rounded-full bg-stone-900 px-6 py-3 font-semibold text-white dark:bg-violet-600"
          >
            My Account
          </Link>

        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-white px-6 py-12 dark:bg-gray-950">

      <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-10 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
          ✓
        </div>

        <h1 className="mt-6 text-3xl font-bold text-stone-900 dark:text-white">
          Order Placed Successfully!
        </h1>

        <p className="mt-4 text-stone-600 dark:text-gray-400">
          {isPaid
            ? "Your payment was successful. Thank you for shopping with us!"
            : "Your Cash on Delivery order has been placed successfully."}
        </p>

        <div className="mt-8 rounded-xl bg-stone-100 p-5 text-left dark:bg-gray-800">

          <h2 className="text-lg font-bold text-stone-900 dark:text-white">
            Order Details
          </h2>

          <div className="mt-4 space-y-3 text-sm">

            <div className="flex justify-between gap-4">
              <span className="text-stone-600 dark:text-gray-400">
                Order ID
              </span>

              <span className="break-all text-right font-medium text-stone-900 dark:text-white">
                {order._id}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-stone-600 dark:text-gray-400">
                Payment Method
              </span>

              <span className="font-medium text-stone-900 dark:text-white">
                {order.paymentMethod}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-stone-600 dark:text-gray-400">
                Payment Status
              </span>

              <span
                className={`font-medium ${
                  isPaid ? "text-green-600" : "text-yellow-600"
                }`}
              >
                {order.paymentStatus}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-stone-600 dark:text-gray-400">
                Order Status
              </span>

              <span className="font-medium text-green-600">
                {order.orderStatus}
              </span>
            </div>

            <div className="flex justify-between border-t border-stone-300 pt-3 dark:border-gray-600">
              <span className="font-semibold text-stone-900 dark:text-white">
                Total Amount
              </span>

              <span className="font-bold text-stone-900 dark:text-white">
                ₹{order.totalAmount?.toLocaleString("en-IN")}
              </span>
            </div>

          </div>
        </div>

        <p className="mt-7 text-sm text-stone-500 dark:text-gray-400 animate-pulse">
          Redirecting to your order summary...
        </p>

      </div>

    </main>
  );
}