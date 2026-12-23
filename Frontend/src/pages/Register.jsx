import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import GoogleLogin from "../components/GoogleLogin";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");

    const formData = new FormData(e.target);

    const name = formData.get("name")?.trim();
    const email = formData.get("email")?.trim();
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register({
        name,
        email,
        password,
      });

      navigate("/login");
    } catch (error) {
      console.error("Registration error:", error);
      console.error("Backend response:", error.response?.data);

      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cover bg-center bg-no-repeat px-4 py-12 sm:px-6"
      style={{
        backgroundImage:
          "linear-gradient(rgba(30, 25, 35, 0.35), rgba(30, 25, 35, 0.48)), url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=2000&q=85')",
      }}
    >
      {/* Background Decorations */}
      <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-violet-300/20 blur-[120px]" />
      <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-rose-200/20 blur-[120px]" />

      {/* Register Card */}
      <form
        onSubmit={handleRegister}
        className="relative z-10 w-full max-w-[490px] overflow-hidden rounded-[2rem] border border-white/50 bg-[#fffdf9]/85 p-7 shadow-[15px_15px_45px_rgba(0,0,0,0.18),-8px_-8px_30px_rgba(255,255,255,0.18)] backdrop-blur-2xl sm:p-10 dark:border-slate-600/50 dark:bg-slate-900/85"
      >
        {/* Top Accent */}
        <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-violet-300 via-violet-600 to-rose-300" />

        {/* Brand */}
        <div className="mb-7 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-white"
          >
            Shopify
            <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
          </Link>

          <div className="mx-auto mt-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-100 bg-gradient-to-br from-white to-violet-100 text-2xl text-violet-600 shadow-[5px_5px_14px_rgba(139,92,246,0.12),-4px_-4px_12px_rgba(255,255,255,0.9)] dark:border-violet-900 dark:from-slate-800 dark:to-violet-950 dark:text-violet-300">
            ♡
          </div>

          <h1 className="mt-5 font-serif text-3xl font-bold tracking-tight text-stone-900 dark:text-white">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-stone-500 dark:text-slate-400">
            Join us and discover a better shopping experience.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400">
            <span>!</span>
            <p>{error}</p>
          </div>
        )}

        {/* Full Name */}
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-semibold text-stone-700 dark:text-slate-200"
          >
            Full Name
          </label>

          <input
            id="name"
            type="text"
            name="name"
            required
            minLength={2}
            placeholder="Your name"
            className="w-full rounded-2xl border border-stone-200/80 bg-white/75 px-4 py-3.5 text-sm text-stone-900 shadow-[inset_3px_3px_7px_rgba(120,110,90,0.07),inset_-3px_-3px_7px_rgba(255,255,255,0.9)] outline-none transition placeholder:text-stone-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100/70 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-violet-500 dark:focus:ring-violet-900/30"
          />
        </div>

        {/* Email */}
        <div className="mt-4">
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-stone-700 dark:text-slate-200"
          >
            Email Address
          </label>

          <input
            id="email"
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            className="w-full rounded-2xl border border-stone-200/80 bg-white/75 px-4 py-3.5 text-sm text-stone-900 shadow-[inset_3px_3px_7px_rgba(120,110,90,0.07),inset_-3px_-3px_7px_rgba(255,255,255,0.9)] outline-none transition placeholder:text-stone-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100/70 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-violet-500 dark:focus:ring-violet-900/30"
          />
        </div>

        {/* Password */}
        <div className="mt-4">
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-semibold text-stone-700 dark:text-slate-200"
          >
            Password
          </label>

          <input
            id="password"
            type="password"
            name="password"
            required
            minLength={8}
            placeholder="At least 8 characters"
            className="w-full rounded-2xl border border-stone-200/80 bg-white/75 px-4 py-3.5 text-sm text-stone-900 shadow-[inset_3px_3px_7px_rgba(120,110,90,0.07),inset_-3px_-3px_7px_rgba(255,255,255,0.9)] outline-none transition placeholder:text-stone-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100/70 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-violet-500 dark:focus:ring-violet-900/30"
          />
        </div>

        {/* Confirm Password */}
        <div className="mt-4">
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-semibold text-stone-700 dark:text-slate-200"
          >
            Confirm Password
          </label>

          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            required
            minLength={8}
            placeholder="Confirm your password"
            className="w-full rounded-2xl border border-stone-200/80 bg-white/75 px-4 py-3.5 text-sm text-stone-900 shadow-[inset_3px_3px_7px_rgba(120,110,90,0.07),inset_-3px_-3px_7px_rgba(255,255,255,0.9)] outline-none transition placeholder:text-stone-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100/70 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-violet-500 dark:focus:ring-violet-900/30"
          />
        </div>

        {/* Create Account Button */}
        <button
          type="submit"
          disabled={loading}
          className="mt-7 w-full rounded-2xl bg-gradient-to-r from-violet-700 to-violet-600 px-5 py-3.5 font-semibold text-white shadow-[0_8px_20px_rgba(109,40,217,0.25)] transition duration-300 hover:-translate-y-0.5 hover:from-violet-800 hover:to-violet-700 hover:shadow-[0_12px_25px_rgba(109,40,217,0.3)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <span className="inline-flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Creating Account...
            </span>
          ) : (
            "Create Account"
          )}
        </button>

        {/* Divider */}
        <div className="my-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-stone-200 dark:bg-slate-700" />

          <span className="text-xs font-medium uppercase tracking-wider text-stone-400 dark:text-slate-500">
            Or continue with
          </span>

          <div className="h-px flex-1 bg-stone-200 dark:bg-slate-700" />
        </div>

        {/* Google Login */}
        <div className="rounded-2xl border border-stone-200/80 bg-white/60 p-2 shadow-[4px_4px_12px_rgba(120,110,90,0.06),-3px_-3px_10px_rgba(255,255,255,0.8)] dark:border-slate-700 dark:bg-slate-800/50">
          <GoogleLogin />
        </div>

        {/* Login Link */}
        <p className="mt-7 text-center text-sm text-stone-600 dark:text-slate-400">
          Already have an account?
          <Link
            to="/login"
            className="ml-1 font-bold text-violet-700 transition hover:text-violet-900 hover:underline dark:text-violet-400 dark:hover:text-violet-300"
          >
            Sign In
          </Link>
        </p>

        <p className="mt-5 text-center text-xs text-stone-400 dark:text-slate-500">
          By creating an account, you agree to our store terms and policies.
        </p>
      </form>
    </main>
  );
}