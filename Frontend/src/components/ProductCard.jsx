import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  const handleAddToCart = () => {
    console.log("Add to Cart:", product);
  };

  const handleAddToWishlist = () => {
    console.log("Add to Wishlist:", product);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900">

      <Link to={`/products/${product.id}`}>
        <div className="flex h-56 items-center justify-center bg-stone-100 dark:bg-gray-800">

          {product.image?.startsWith("http") ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-7xl">
              {product.image}
            </span>
          )}

        </div>
      </Link>

      <div className="p-5">

        <p className="text-sm text-stone-500 dark:text-gray-400">
          {product.category}
        </p>

        <Link to={`/products/${product.id}`}>
          <h2 className="mt-2 font-semibold text-stone-900 hover:text-violet-700 dark:text-white dark:hover:text-violet-400">
            {product.name}
          </h2>
        </Link>

        <p className="mt-3 text-lg font-bold text-stone-900 dark:text-white">
          ₹{product.price.toLocaleString("en-IN")}
        </p>

        <div className="mt-5 flex gap-2">

          <button
            onClick={handleAddToCart}
            className="flex-1 rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700 dark:bg-violet-600 dark:hover:bg-violet-500"
          >
            Add to Cart
          </button>

          <button
            onClick={handleAddToWishlist}
            className="rounded-full border border-stone-300 px-4 py-2 text-stone-700 transition hover:bg-stone-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
            title="Add to Wishlist"
          >
            ♡
          </button>

        </div>

      </div>

    </div>
  );
}