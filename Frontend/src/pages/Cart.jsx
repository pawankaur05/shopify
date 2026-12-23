
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

import {
  getCart,
  updateCartItem,
  removeFromCart,
} from "../services/CartService";

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState("");

  // Get image URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return `http://localhost:5000${image}`;
  };

  // Format price
  const formatPrice = (price, currency = "INR") => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(price) || 0);
  };

  // Fetch cart
  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      const cart = await getCart();

      setCartItems(cart.items || []);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to load your cart."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Increase quantity
  const increaseQuantity = async (item) => {
    try {
      setProcessing(item._id);
      setError("");

      const updatedCart = await updateCartItem(
        item._id,
        item.quantity + 1
      );

      setCartItems(updatedCart.items || []);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to update quantity."
      );
    } finally {
      setProcessing("");
    }
  };

  // Decrease quantity
  const decreaseQuantity = async (item) => {
    if (item.quantity <= 1) return;

    try {
      setProcessing(item._id);
      setError("");

      const updatedCart = await updateCartItem(
        item._id,
        item.quantity - 1
      );

      setCartItems(updatedCart.items || []);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to update quantity."
      );
    } finally {
      setProcessing("");
    }
  };

  // Remove product
  const removeItem = async (itemId) => {
    try {
      setProcessing(itemId);
      setError("");

      const updatedCart = await removeFromCart(itemId);

      setCartItems(updatedCart.items || []);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to remove product."
      );
    } finally {
      setProcessing("");
    }
  };

  // Calculate subtotal
  const subtotal = cartItems.reduce(
    (total, item) =>
      total + (item.product?.price || 0) * item.quantity,
    0
  );

  const currency = cartItems[0]?.product?.currency || "INR";

  // Loading
  if (loading) {
    return (
      <main className="min-h-screen w-full bg-[#f7f7fa] px-5 py-12 dark:bg-[#15151c] sm:px-10 lg:px-16 xl:px-20">
        <div className="flex min-h-[50vh] flex-col items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-violet-100 border-t-violet-500" />

          <p className="mt-5 text-sm text-gray-500 dark:text-gray-400">
            Loading your cart...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-[#f7f7fa] px-5 py-12 text-[#292735] transition-colors duration-300 dark:bg-[#15151c] dark:text-white sm:px-10 lg:px-16 xl:px-20">

      {/* Heading */}
      <section className="mb-12">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-violet-500">
          Your Shopping Bag
        </p>

        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Shopping Cart
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-7 text-gray-500 dark:text-gray-400">
          Review your selected products and get ready
          to complete your purchase.
        </p>
      </section>

      {/* Error */}
      {error && (
        <div className="mb-7 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-sm font-medium text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Empty Cart */}
      {cartItems.length === 0 ? (
        <div className="rounded-3xl border border-[#eeeaf4] bg-white px-6 py-24 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f1eef7] text-4xl dark:bg-violet-950">
            🛍️
          </div>

          <h2 className="mt-7 text-2xl font-semibold">
            Your cart is empty
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500 dark:text-gray-400">
            Looks like you haven't added anything to your cart yet.
            Explore our collection and find something you love.
          </p>

          <Link
            to="/shop"
            className="mt-7 inline-flex rounded-xl bg-[#7866a8] px-8 py-4 text-sm font-semibold text-white shadow-[0_5px_14px_rgba(120,102,168,0.18)] transition hover:-translate-y-0.5 hover:bg-[#695694]"
          >
            Continue Shopping →
          </Link>

        </div>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-3">

          {/* Cart Products */}
          <section className="space-y-5 lg:col-span-2">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-semibold">
                Your Items
              </h2>

              <span className="rounded-full bg-[#eeebf5] px-4 py-2 text-xs font-semibold text-[#7866a8] dark:bg-violet-950 dark:text-violet-300">
                {cartItems.length} Items
              </span>
            </div>

            {cartItems.map((item) => {
              const product = item.product;

              if (!product) return null;

              return (
                <div
                  key={item._id}
                  className="flex flex-col gap-5 rounded-2xl border border-[#eeedf2] bg-white p-5 shadow-[0_5px_20px_rgba(40,35,65,0.035)] transition duration-300 hover:shadow-[0_10px_30px_rgba(40,35,65,0.07)] dark:border-gray-800 dark:bg-gray-900 sm:flex-row"
                >

                  {/* Product Image */}
                  <Link
                    to={`/products/${product._id}`}
                    className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-[#f5f4f7] sm:h-36 sm:w-36 dark:bg-gray-800"
                  >
                    {product.image ? (
                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          e.currentTarget.nextElementSibling.style.display = "flex";
                        }}
                      />
                    ) : null}

                    <div
                      className={`absolute inset-0 items-center justify-center text-5xl text-gray-300 ${
                        product.image ? "hidden" : "flex"
                      }`}
                    >
                      🛍️
                    </div>
                  </Link>

                  {/* Product Information */}
                  <div className="flex flex-1 flex-col justify-between">

                    <div>
                      {product.brand && (
                        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
                          {product.brand}
                        </p>
                      )}

                      <Link to={`/products/${product._id}`}>
                        <h3 className="text-lg font-semibold text-[#302d3b] transition-colors hover:text-[#7866a8] dark:text-gray-100">
                          {product.name}
                        </h3>
                      </Link>

                      <p className="mt-3 text-base font-semibold text-[#7866a8] dark:text-violet-400">
                        {formatPrice(product.price, product.currency)}
                      </p>

                      {item.selectedSize && (
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                          Size: {item.selectedSize}
                        </p>
                      )}

                      {item.selectedColor && (
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          Color: {item.selectedColor}
                        </p>
                      )}
                    </div>

                    {/* Quantity and Remove */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

                      <div className="flex items-center gap-3 rounded-xl border border-[#eeedf2] bg-[#fafafd] p-1.5 dark:border-gray-700 dark:bg-gray-800">

                        <button
                          onClick={() => decreaseQuantity(item)}
                          disabled={item.quantity <= 1 || processing === item._id}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-600 transition hover:bg-white hover:text-violet-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                          −
                        </button>

                        <span className="min-w-6 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => increaseQuantity(item)}
                          disabled={
                            item.quantity >= product.stock ||
                            processing === item._id
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-gray-600 transition hover:bg-white hover:text-violet-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                          +
                        </button>

                      </div>

                      <button
                        onClick={() => removeItem(item._id)}
                        disabled={processing === item._id}
                        className="text-sm font-medium text-gray-400 transition hover:text-rose-500 disabled:opacity-50"
                      >
                        {processing === item._id ? "Please wait..." : "Remove"}
                      </button>

                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="text-left sm:text-right">
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                      Total
                    </p>

                    <p className="mt-2 text-lg font-semibold text-[#302d3b] dark:text-white">
                      {formatPrice(
                        product.price * item.quantity,
                        product.currency
                      )}
                    </p>
                  </div>

                </div>
              );
            })}

            {/* Continue Shopping */}
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 pt-3 text-sm font-semibold text-[#7866a8] transition hover:text-[#695694] dark:text-violet-400"
            >
              ← Continue Shopping
            </Link>

          </section>

          {/* Order Summary */}
          <aside className="sticky top-6 h-fit rounded-3xl border border-white bg-white/85 p-7 shadow-[0_8px_30px_rgba(50,45,80,0.05)] backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/85">

            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
              Your Purchase
            </p>

            <h2 className="text-2xl font-semibold">
              Order Summary
            </h2>

            <div className="mt-8 space-y-5">

              <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                <span>Subtotal</span>

                <span className="font-medium text-[#302d3b] dark:text-gray-200">
                  {formatPrice(subtotal, currency)}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                <span>Shipping</span>

                <span className="font-medium text-green-600">
                  Free
                </span>
              </div>

              <div className="border-t border-[#eeedf2] pt-5 dark:border-gray-700">

                <div className="flex justify-between">
                  <span className="text-base font-semibold">
                    Total
                  </span>

                  <span className="text-xl font-semibold text-[#7866a8] dark:text-violet-400">
                    {formatPrice(subtotal, currency)}
                  </span>
                </div>

                <p className="mt-2 text-xs text-gray-400">
                  Shipping and taxes are calculated at checkout.
                </p>

              </div>

            </div>

            <Link
              to="/checkout"
              className="mt-8 block rounded-xl bg-[#7866a8] px-6 py-4 text-center text-sm font-semibold text-white shadow-[0_5px_14px_rgba(120,102,168,0.18)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#695694]"
            >
              Proceed to Checkout →
            </Link>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400">
              <span>🔒</span>
              <span>Secure checkout experience</span>
            </div>

          </aside>

        </div>
      )}

    </main>
  );
}
