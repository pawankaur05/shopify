import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { UserRound } from "lucide-react";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { getAllCategories } from "../services/ProductService";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const { darkMode, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const [categories, setCategories] = useState([]);

  const showCategories =
    location.pathname === "/" || location.pathname === "/shop";

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getAllCategories();
        setCategories(Array.isArray(response) ? response : []);
      } catch (error) {
        console.error("Unable to load categories:", error);
      }
    };

    fetchCategories();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navLinkClass = `relative text-sm lg:text-base font-semibold transition-all duration-300 hover:text-violet-600 after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:rounded-full after:bg-violet-500 after:transition-all hover:after:w-full`;

  return (
    <nav
      className={`sticky top-0 z-50 w-full border-b backdrop-blur-2xl transition-all duration-300 ${
        darkMode
          ? "bg-slate-900/80 border-white/10 text-slate-100 shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
          : "bg-[#fffdf9]/80 border-white/70 text-[#403a35] shadow-[0_8px_32px_rgba(125,105,80,0.07)]"
      }`}
    >
      <div className="w-full px-4 lg:px-10">

        {/* Main Navbar */}
        <div className="flex items-center justify-between min-h-20 py-3 gap-4">

          {/* Logo */}
          <Link
            to="/"
            className="group text-3xl lg:text-4xl font-extrabold tracking-tight shrink-0"
          >
            Shopify
            <span className="text-[#a78bfa] group-hover:text-violet-600 transition-colors">
              .
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-4 lg:gap-6">
            <Link to="/" className={navLinkClass}>
              Home
            </Link>

            <Link to="/shop" className={navLinkClass}>
              Shop
            </Link>

            <Link to="/cart" className={navLinkClass}>
              Cart
            </Link>

            <Link to="/about" className={navLinkClass}>
              About
            </Link>

            <Link to="/contact" className={navLinkClass}>
              Contact Us
            </Link>
          </div>

          {/* Theme Toggle */}
          <div className="flex items-center justify-center shrink-0">
            <button
              onClick={toggleTheme}
              className={`w-9 h-9 flex items-center justify-center rounded-xl text-lg border backdrop-blur-xl transition-all duration-300 hover:scale-110 ${
                darkMode
                  ? "bg-white/10 border-white/10 shadow-[inset_2px_2px_5px_rgba(255,255,255,0.05),0_4px_12px_rgba(0,0,0,0.15)]"
                  : "bg-white/65 border-white/90 shadow-[inset_2px_2px_5px_rgba(255,255,255,0.9),0_4px_15px_rgba(160,140,110,0.1)]"
              }`}
              title="Toggle Theme"
              aria-label="Toggle Theme"
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3 lg:gap-5 shrink-0">

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="text-3xl font-bold leading-none text-rose-400 hover:text-rose-500 hover:scale-110 transition-all duration-300"
              title="My Wishlist"
              aria-label="My Wishlist"
            >
              ♥
            </Link>

            {/* My Account */}
            <Link
              to={user ? "/account" : "/login"}
              className="flex items-center gap-1.5 hover:text-violet-600 hover:scale-105 transition-all duration-300"
              title="My Account"
              aria-label="My Account"
            >
              <UserRound size={21} strokeWidth={2} />

              <span className="hidden lg:inline text-sm font-semibold">
                Account
              </span>
            </Link>

            {/* Authentication */}
            {user ? (
              <div className="flex items-center gap-3">
                <span className="hidden lg:block text-sm font-semibold">
                  Hi, {user.name}
                </span>

                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-bold rounded-xl bg-violet-500/90 text-white border border-white/30 shadow-[0_5px_15px_rgba(139,92,246,0.2)] hover:bg-violet-600 hover:-translate-y-0.5 transition-all duration-300"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-semibold hover:text-violet-600 transition"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-bold rounded-xl bg-violet-500/90 text-white border border-white/30 shadow-[0_5px_15px_rgba(139,92,246,0.2)] hover:bg-violet-600 hover:-translate-y-0.5 transition-all duration-300"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Links */}
        <div className="flex md:hidden items-center justify-center gap-5 py-2">
          <Link
            to="/"
            className="text-sm font-semibold hover:text-violet-600 transition"
          >
            Home
          </Link>

          <Link
            to="/shop"
            className="text-sm font-semibold hover:text-violet-600 transition"
          >
            Shop
          </Link>

          <Link
            to="/about"
            className="text-sm font-semibold hover:text-violet-600 transition"
          >
            About
          </Link>

          <Link
            to="/cart"
            className="text-sm font-semibold hover:text-violet-600 transition"
          >
            Cart
          </Link>
        </div>

        {/* Categories Section */}
        {showCategories && (
          <div
            className={`border-t ${
              darkMode ? "border-white/10" : "border-[#eae3d9]/70"
            }`}
          >
            <div className="relative">

              {/* Left Fade */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-6 z-10 pointer-events-none ${
                  darkMode
                    ? "bg-gradient-to-r from-slate-900/90 to-transparent"
                    : "bg-gradient-to-r from-[#fffdf9]/95 to-transparent"
                }`}
              />

              {/* Right Fade */}
              <div
                className={`absolute right-0 top-0 bottom-0 w-6 z-10 pointer-events-none ${
                  darkMode
                    ? "bg-gradient-to-l from-slate-900/90 to-transparent"
                    : "bg-gradient-to-l from-[#fffdf9]/95 to-transparent"
                }`}
              />

              {/* Scrollable Categories */}
              <div
                className="flex items-center gap-3 overflow-x-auto overflow-y-hidden whitespace-nowrap py-3 px-5 scroll-smooth"
                style={{
                  scrollbarWidth: "thin",
                  scrollbarColor: darkMode
                    ? "#a78bfa #1e293b"
                    : "#c4b5fd #f5f0e8",
                }}
              >

                {/* All Products */}
                <Link
                  to="/shop"
                  className={`shrink-0 px-4 py-2 rounded-full text-xs lg:text-sm font-bold border backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 ${
                    darkMode
                      ? "bg-violet-400/20 border-violet-300/30 text-violet-100 hover:bg-violet-500/40"
                      : "bg-[#eee7ff]/80 border-white text-[#7554b8] shadow-[0_4px_12px_rgba(139,92,246,0.08)] hover:bg-[#e5d9ff]"
                  }`}
                >
                  All Products
                </Link>

                {/* Dynamic Categories */}
                {categories.map((category) => (
                  <Link
                    key={category._id}
                    to={`/shop?category=${category._id}`}
                    className={`shrink-0 px-4 py-2 rounded-full text-xs lg:text-sm font-semibold border backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 ${
                      darkMode
                        ? "bg-white/[0.06] border-white/10 text-slate-200 hover:bg-white/15 hover:border-violet-300/30"
                        : "bg-white/55 border-white/90 text-[#71665b] shadow-[0_4px_12px_rgba(125,105,80,0.05)] hover:bg-white/90 hover:text-violet-700 hover:shadow-[0_6px_18px_rgba(139,92,246,0.1)]"
                    }`}
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}