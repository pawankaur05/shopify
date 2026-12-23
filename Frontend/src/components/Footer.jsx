
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-16 bg-stone-900 text-white">

      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-4">

        <div>
          <h2 className="text-2xl font-bold">
            Shopify Store
          </h2>

          <p className="mt-4 text-sm leading-6 text-stone-400">
            Discover quality products, great prices, and a better shopping experience.
          </p>
        </div>

        <div>
          <h3 className="font-semibold">
            Quick Links
          </h3>

          <div className="mt-4 space-y-3 text-sm text-stone-400">

            <Link to="/" className="block hover:text-white">
              Home
            </Link>

            <Link to="/shop" className="block hover:text-white">
              Shop
            </Link>

            <Link to="/wishlist" className="block hover:text-white">
              Wishlist
            </Link>

            <Link to="/cart" className="block hover:text-white">
              Cart
            </Link>

          </div>
        </div>

        <div>
          <h3 className="font-semibold">
            My Account
          </h3>

          <div className="mt-4 space-y-3 text-sm text-stone-400">

            <Link to="/login" className="block hover:text-white">
              Login
            </Link>

            <Link to="/register" className="block hover:text-white">
              Register
            </Link>

            <Link to="/account" className="block hover:text-white">
              My Account
            </Link>

            <Link to="/orders" className="block hover:text-white">
              My Orders
            </Link>

          </div>
        </div>

        <div>
          <h3 className="font-semibold">
            Contact Us
          </h3>

          <p className="mt-4 text-sm text-stone-400">
            Email: support@example.com
          </p>

          <p className="mt-2 text-sm text-stone-400">
            Phone: +91 9876543210
          </p>
        </div>

      </div>

      <div className="border-t border-stone-700 px-6 py-5 text-center text-sm text-stone-400">
        © {new Date().getFullYear()} Shopify Store. All rights reserved.
      </div>

    </footer>
  );
}
