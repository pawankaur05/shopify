import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  ShoppingCart,
  Store,
  LogOut,
  Package,
  User,
  CalendarDays,
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  ArrowRight,
  Trash2,
  Plus,
  Menu,
  X,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/Api";
import { addToCart as addProductToCart } from "../services/CartService";
import { BACKEND_URL } from "../services/BackendUrl";

const formatPrice = (price) => {
  return `₹${Number(price || 0).toLocaleString("en-IN")}`;
};

const FALLBACK_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#F1F4F8" />
      <g fill="none" stroke="#A8B5C6" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
        <rect x="115" y="105" width="170" height="145" rx="12" />
        <circle cx="165" cy="155" r="15" />
        <path d="m125 225 55-55 38 38 25-25 42 42" />
      </g>
      <text x="200" y="300" text-anchor="middle" fill="#718096" font-family="Arial, sans-serif" font-size="18">Image unavailable</text>
    </svg>
  `);

const getImageUrl = (image) => {
  if (!image) return FALLBACK_IMAGE;

  if (Array.isArray(image)) {
    return getImageUrl(image[0]);
  }

  if (typeof image === "object") {
    image =
      image.url ||
      image.secure_url ||
      image.imageUrl ||
      image.path ||
      image.filename ||
      image.image ||
      image.src;
  }

  if (typeof image !== "string" || !image.trim()) {
    return FALLBACK_IMAGE;
  }

  const imagePath = image.trim().replace(/\\/g, "/");

  if (
    /^(https?:)?\/\//i.test(imagePath) ||
    /^(data:|blob:)/i.test(imagePath)
  ) {
    return imagePath.startsWith("//")
      ? `https:${imagePath}`
      : imagePath;
  }

  const normalizedPath = imagePath.startsWith("/")
    ? imagePath
    : `/${imagePath}`;

  return `${BACKEND_URL}${normalizedPath}`;
};

const handleImageError = (event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = FALLBACK_IMAGE;
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getOrderStatusStyle = (status) => {
  const value = status?.toLowerCase();

  if (value === "delivered" || value === "completed") {
    return "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400";
  }

  if (value === "cancelled") {
    return "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400";
  }

  if (value === "shipped" || value === "processing") {
    return "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400";
  }

  return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400";
};

const getPaymentStatusStyle = (status) => {
  const value = status?.toLowerCase();

  if (value === "paid" || value === "completed") {
    return "text-green-600 dark:text-green-400";
  }

  if (value === "failed") {
    return "text-red-600 dark:text-red-400";
  }

  return "text-amber-600 dark:text-amber-400";
};

const Account = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("overview");

  const [orders, setOrders] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [wishlistLoading, setWishlistLoading] = useState(true);

  const [processing, setProcessing] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchOrders();
    fetchWishlist();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const response = await api.get("/orders/my-orders");

      const orderData = response.data.orders || response.data;

      setOrders(Array.isArray(orderData) ? orderData : []);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    try {
      setWishlistLoading(true);

      const response = await api.get("/wishlist");

      const wishlistData = response.data.wishlist || response.data;

      setWishlistItems(
        Array.isArray(wishlistData) ? wishlistData : []
      );
    } catch (err) {
      console.error("Error fetching wishlist:", err);
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleRemoveWishlist = async (productId) => {
    try {
      setProcessing(productId);
      setError("");
      setMessage("");

      await api.delete(`/wishlist/${productId}`);

      setWishlistItems((previousItems) =>
        previousItems.filter((item) => {
          const product = item.product || item;

          return product._id !== productId;
        })
      );

      setMessage("Product removed from wishlist.");
    } catch (err) {
      console.error("Error removing wishlist item:", err);
      setError("Unable to remove product from wishlist.");
    } finally {
      setProcessing(null);
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      setProcessing(productId);
      setError("");
      setMessage("");

      await addProductToCart(productId, 1);

      setMessage("Product added to cart successfully.");
    } catch (err) {
      console.error("Error adding product to cart:", err);
      setError("Unable to add product to cart.");
    } finally {
      setProcessing(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navigationItems = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "orders",
      label: "My Orders",
      icon: ShoppingBag,
    },
    {
      id: "wishlist",
      label: "My Wishlist",
      icon: Heart,
    },
  ];

  const totalSpent = orders.reduce((total, order) => {
    return total + Number(order.totalAmount || 0);
  }, 0);

  const getProductFromWishlist = (item) => {
    return item.product || item;
  };

  const renderOrders = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5EAF0] bg-white py-16 dark:border-white/10 dark:bg-[#211f27]">
          <RefreshCw className="mb-3 h-7 w-7 animate-spin text-[#7187A6]" />

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Loading your orders...
          </p>
        </div>
      );
    }

    if (orders.length === 0) {
      return (
        <div className="rounded-2xl border border-[#E5EAF0] bg-white px-5 py-16 text-center dark:border-white/10 dark:bg-[#211f27]">
          <Package className="mx-auto mb-4 h-12 w-12 text-gray-300" />

          <h3 className="text-lg font-semibold">
            No orders yet
          </h3>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Your orders will appear here once you make a purchase.
          </p>

          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7187A6] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#536B8C]"
          >
            Explore Shop
            <ArrowRight size={16} />
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-5">
        {orders.map((order) => (
          <div
            key={order._id}
            className="overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white shadow-sm dark:border-white/10 dark:bg-[#211f27]"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-[#E5EAF0] bg-[#F8FAFC] px-5 py-5 dark:border-white/10 dark:bg-white/[0.03] sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                  Order ID
                </p>

                <h3 className="mt-1 break-all text-sm font-semibold">
                  #{order._id}
                </h3>

                <div className="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <CalendarDays size={14} />
                  {formatDate(order.createdAt)}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getOrderStatusStyle(
                    order.orderStatus
                  )}`}
                >
                  {order.orderStatus || "Placed"}
                </span>

                <span className="text-sm font-bold">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
            </div>

            <div className="space-y-4 p-5">
              <h4 className="text-sm font-semibold">
                Order Items
              </h4>

              {order.items?.map((item, index) => {
                const product = item.product || item;

                return (
                  <div
                    key={product._id || index}
                    className="flex flex-col gap-4 rounded-xl bg-[#F8FAFC] p-3 dark:bg-white/[0.04] sm:flex-row sm:items-center"
                  >
                    <img
                      src={getImageUrl(
                        product.image || product.images?.[0] || item.image
                      )}
                      alt={product.name || item.name}
                      onError={handleImageError}
                      className="h-20 w-20 rounded-lg object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <h5 className="text-sm font-semibold">
                        {product.name || item.name || "Product"}
                      </h5>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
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
                            Color: {item.selectedColor}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-sm font-semibold sm:text-right">
                      {formatPrice(
                        Number(item.price || product.price || 0) *
                          Number(item.quantity || 1)
                      )}

                      <p className="mt-1 text-xs font-normal text-gray-400">
                        {formatPrice(item.price || product.price)} each
                      </p>
                    </div>
                  </div>
                );
              })}

              <div className="grid grid-cols-1 gap-4 border-t border-[#E5EAF0] pt-5 dark:border-white/10 sm:grid-cols-2">
                <div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <CreditCard size={14} />
                    Payment Method
                  </div>

                  <p className="mt-2 text-sm font-medium capitalize">
                    {order.paymentMethod || "N/A"}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <CheckCircle size={14} />
                    Payment Status
                  </div>

                  <p
                    className={`mt-2 text-sm font-semibold capitalize ${getPaymentStatusStyle(
                      order.paymentStatus
                    )}`}
                  >
                    {order.paymentStatus || "Pending"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E5EAF0] pt-4 dark:border-white/10">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Total Amount
                </span>

                <span className="text-lg font-bold">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderWishlist = () => {
    if (wishlistLoading) {
      return (
        <div className="flex justify-center rounded-2xl border border-[#E5EAF0] bg-white py-16 dark:border-white/10 dark:bg-[#211f27]">
          <RefreshCw className="h-7 w-7 animate-spin text-[#7187A6]" />
        </div>
      );
    }

    if (wishlistItems.length === 0) {
      return (
        <div className="rounded-2xl border border-[#E5EAF0] bg-white px-5 py-16 text-center dark:border-white/10 dark:bg-[#211f27]">
          <Heart className="mx-auto mb-4 h-12 w-12 text-gray-300" />

          <h3 className="text-lg font-semibold">
            Your wishlist is empty
          </h3>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Save your favourite products here.
          </p>

          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7187A6] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#536B8C]"
          >
            Explore Products
            <ArrowRight size={16} />
          </Link>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {wishlistItems.map((item) => {
          const product = getProductFromWishlist(item);

          if (!product?._id) return null;

          return (
            <div
              key={product._id}
              className="group overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-white/10 dark:bg-[#211f27]"
            >
              <div className="relative overflow-hidden bg-[#F5F7FA] dark:bg-white/[0.04]">
                <img
                  src={getImageUrl(
                    product.image || product.images?.[0] || item.image
                  )}
                  alt={product.name}
                  onError={handleImageError}
                  className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                />

                <button
                  onClick={() => handleRemoveWishlist(product._id)}
                  disabled={processing === product._id}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-sm transition hover:bg-red-50 disabled:opacity-50"
                  title="Remove from wishlist"
                >
                  {processing === product._id ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>

              <div className="p-4">
                {product.brand && (
                  <p className="text-xs font-medium uppercase tracking-wider text-[#7187A6]">
                    {product.brand}
                  </p>
                )}

                <h3 className="mt-1 line-clamp-2 text-sm font-semibold">
                  {product.name}
                </h3>

                <p className="mt-3 text-base font-bold">
                  {formatPrice(product.price)}
                </p>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleAddToCart(product._id)}
                    disabled={processing === product._id}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#7187A6] px-3 py-3 text-xs font-semibold text-white transition hover:bg-[#536B8C] disabled:opacity-50"
                  >
                    <Plus size={15} />
                    Add to Cart
                  </button>

                  <Link
                    to={`/product/${product.slug || product._id}`}
                    className="flex items-center justify-center rounded-xl border border-[#DCE4ED] px-3 text-[#7187A6] transition hover:bg-[#F5F7FA] dark:border-white/10"
                    title="View product"
                  >
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <main className="min-h-screen w-full bg-[#F5F7FA] px-2 py-6 text-[#39323a] transition-colors duration-300 dark:bg-[#15141a] dark:text-white sm:px-3 lg:px-4 xl:px-5">
      <div className="w-full">
        <div className="mb-7 flex items-center justify-between gap-3 px-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7187A6]">
              Your Account
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              My Account
            </h1>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage your profile, orders and wishlist.
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE4ED] bg-white lg:hidden dark:border-white/10 dark:bg-[#211f27]"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {message && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400">
            <span>{message}</span>

            <button onClick={() => setMessage("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
            <span>{error}</span>

            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        <div className="grid w-full grid-cols-1 items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)] xl:gap-6">
          <aside
            className={`${
              sidebarOpen ? "block" : "hidden"
            } lg:sticky lg:top-24 lg:block`}
          >
            <div className="overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white shadow-sm dark:border-white/10 dark:bg-[#211f27]">
              <div className="border-b border-[#E5EAF0] bg-[#F8FAFC] p-5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EAF0F6] text-[#7187A6] dark:bg-[#7187A6]/20 dark:text-[#C5A878]">
                    <User size={23} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold">
                      {user?.name || "Welcome"}
                    </h3>

                    <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                      {user?.email || "Your Account"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3">
                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                  Account Menu
                </p>

                <nav className="space-y-1">
                  {navigationItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setSidebarOpen(false);
                          setMessage("");
                          setError("");
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                          isActive
                            ? "bg-[#7187A6] text-white shadow-sm"
                            : "text-gray-600 hover:bg-[#F5F7FA] dark:text-gray-300 dark:hover:bg-white/[0.05]"
                        }`}
                      >
                        <Icon size={18} />
                        {item.label}

                        {item.id === "orders" && orders.length > 0 && (
                          <span
                            className={`ml-auto rounded-full px-2 py-0.5 text-xs ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-[#EAF0F6] text-[#7187A6] dark:bg-white/10 dark:text-gray-300"
                            }`}
                          >
                            {orders.length}
                          </span>
                        )}

                        {item.id === "wishlist" &&
                          wishlistItems.length > 0 && (
                            <span
                              className={`ml-auto rounded-full px-2 py-0.5 text-xs ${
                                isActive
                                  ? "bg-white/20 text-white"
                                  : "bg-[#EAF0F6] text-[#7187A6] dark:bg-white/10 dark:text-gray-300"
                              }`}
                            >
                              {wishlistItems.length}
                            </span>
                          )}
                      </button>
                    );
                  })}
                </nav>

                <div className="my-4 border-t border-[#E5EAF0] dark:border-white/10" />

                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                  Shopping
                </p>

                <nav className="space-y-1">
                  <Link
                    to="/cart"
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-600 transition hover:bg-[#F5F7FA] dark:text-gray-300 dark:hover:bg-white/[0.05]"
                  >
                    <ShoppingCart size={18} />
                    My Cart
                  </Link>

                  <Link
                    to="/shop"
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-600 transition hover:bg-[#F5F7FA] dark:text-gray-300 dark:hover:bg-white/[0.05]"
                  >
                    <Store size={18} />
                    Explore Shop
                  </Link>
                </nav>

                <div className="my-4 border-t border-[#E5EAF0] dark:border-white/10" />

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            </div>
          </aside>

          <section className="min-w-0">
            {activeTab === "overview" && (
              <div className="space-y-5">
                <div className="relative overflow-hidden rounded-2xl border border-[#DCE5EF] bg-gradient-to-r from-[#EAF0F7] via-[#F3F6FA] to-[#F8FAFC] p-6 text-[#34445A] shadow-sm sm:p-8">
                  <div className="relative z-10">
                    <p className="text-sm font-medium text-[#718096]">
                      Welcome back,
                    </p>

                    <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                      {user?.name || "Customer"}!
                    </h2>

                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#65758B]">
                      Your personal space to manage your orders,
                      discover your favourite products and keep
                      everything organised.
                    </p>

                    <Link
                      to="/shop"
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7187A6] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#536B8C]"
                    >
                      Continue Shopping
                      <ArrowRight size={16} />
                    </Link>
                  </div>

                  <ShoppingBag
                    size={150}
                    className="absolute -bottom-10 -right-5 rotate-[-15deg] text-[#7187A6]/10"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#E5EAF0] bg-white p-5 dark:border-white/10 dark:bg-[#211f27]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                      <ShoppingBag size={19} />
                    </div>

                    <p className="mt-4 text-2xl font-bold">
                      {orders.length}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Total Orders
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E5EAF0] bg-white p-5 dark:border-white/10 dark:bg-[#211f27]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-500 dark:bg-red-500/10">
                      <Heart size={19} />
                    </div>

                    <p className="mt-4 text-2xl font-bold">
                      {wishlistItems.length}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Wishlist Products
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E5EAF0] bg-white p-5 dark:border-white/10 dark:bg-[#211f27]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                      <CreditCard size={19} />
                    </div>

                    <p className="mt-4 text-2xl font-bold">
                      {formatPrice(totalSpent)}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Total Order Value
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E5EAF0] bg-white p-5 dark:border-white/10 dark:bg-[#211f27] sm:p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold">
                        Account Information
                      </h3>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Your personal account details
                      </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F7FA] text-[#7187A6] dark:bg-white/5 dark:text-[#C5A878]">
                      <User size={19} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-gray-400">
                        Full Name
                      </p>

                      <p className="mt-2 break-words text-sm font-semibold">
                        {user?.name || "Not available"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Email Address
                      </p>

                      <p className="mt-2 break-all text-sm font-semibold">
                        {user?.email || "Not available"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Account Role
                      </p>

                      <p className="mt-2 text-sm font-semibold capitalize">
                        {user?.role || "Customer"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Account Status
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400">
                        <CheckCircle size={15} />
                        Active
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold">
                        All Your Orders
                      </h3>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Complete details of your purchases
                      </p>
                    </div>

                    <button
                      onClick={fetchOrders}
                      className="flex items-center gap-2 rounded-lg border border-[#DCE4ED] bg-white px-3 py-2 text-xs font-medium text-[#7187A6] transition hover:bg-[#F5F7FA] dark:border-white/10 dark:bg-[#211f27] dark:hover:bg-white/5"
                    >
                      <RefreshCw size={14} />
                      Refresh
                    </button>
                  </div>

                  {renderOrders()}
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div>
                <div className="mb-5">
                  <h2 className="text-xl font-bold sm:text-2xl">
                    My Orders
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    View all your orders and their complete details.
                  </p>
                </div>

                {renderOrders()}
              </div>
            )}

            {activeTab === "wishlist" && (
              <div>
                <div className="mb-5">
                  <h2 className="text-xl font-bold sm:text-2xl">
                    My Wishlist
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Your saved favourite products in one place.
                  </p>
                </div>

                {renderWishlist()}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
};

export default Account;