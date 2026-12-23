import { useEffect, useState } from "react";
import api from "../services/Api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch orders of the logged-in user
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders/my-orders");

      console.log("Fetched Orders:", response.data.orders);

      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Fetch Orders Error:", error);

      setError(
        error.response?.data?.message || "Unable to fetch your orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-12 text-stone-900 dark:text-white">
        <p className="text-center text-stone-600 dark:text-gray-400">
          Loading your orders...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-12 text-stone-900 dark:text-white">
        <p className="text-center text-red-500">{error}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 text-stone-900 dark:text-white">
      <h1 className="text-4xl font-bold text-stone-900 dark:text-white">
        My Orders
      </h1>

      <p className="mt-3 text-stone-600 dark:text-gray-400">
        View your previous purchases and order status.
      </p>

      <div className="mt-10 space-y-6">
        {orders.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-xl font-semibold">
              No orders found
            </h2>

            <p className="mt-3 text-stone-600 dark:text-gray-400">
              You haven't placed any orders yet.
            </p>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order._id}
              className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div>
                  <h2 className="text-lg font-semibold text-stone-900 dark:text-white">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </h2>

                  <p className="mt-2 text-sm text-stone-600 dark:text-gray-400">
                    Ordered on{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <span
                  className={`h-fit w-fit rounded-full px-4 py-2 text-sm font-medium ${
                    order.orderStatus === "Delivered"
                      ? "bg-green-100 text-green-700"
                      : order.orderStatus === "Cancelled"
                      ? "bg-red-100 text-red-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {order.orderStatus}
                </span>
              </div>

              <div className="mt-6 space-y-4 border-t border-stone-200 pt-5 dark:border-gray-700">
                {order.items.map((item, index) => (
                  <div
                    key={item._id || index}
                    className="flex flex-col justify-between gap-3 sm:flex-row"
                  >
                    <div>
                      <p className="font-medium text-stone-900 dark:text-white">
                        {item.name}
                      </p>

                      <p className="mt-1 text-sm text-stone-600 dark:text-gray-400">
                        Quantity: {item.quantity}
                      </p>

                      {item.selectedSize && (
                        <p className="text-sm text-stone-600 dark:text-gray-400">
                          Size: {item.selectedSize}
                        </p>
                      )}

                      {item.selectedColor && (
                        <p className="text-sm text-stone-600 dark:text-gray-400">
                          Color: {item.selectedColor}
                        </p>
                      )}
                    </div>

                    <p className="font-semibold text-stone-900 dark:text-white">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-between border-t border-stone-200 pt-5 dark:border-gray-700">
                <p className="font-semibold text-stone-900 dark:text-white">
                  Total Amount
                </p>

                <p className="font-bold text-stone-900 dark:text-white">
                  ₹{order.totalAmount.toLocaleString("en-IN")}
                </p>
              </div>

              <p className="mt-3 text-sm text-stone-600 dark:text-gray-400">
                Payment: {order.paymentMethod} ({order.paymentStatus})
              </p>
            </div>
          ))
        )}
      </div>
    </main>
  );
}