import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import {
  getProductsByCategory,
  getAllCategories,
} from "../services/ProductService";

export default function CategoryProducts() {
  const { category } = useParams();

  const [products, setProducts] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch products belonging to this category
        const response = await getProductsByCategory(category);

        setProducts(response);

        // Fetch all categories
        const categories = await getAllCategories();

        // Find the category using its MongoDB ID
        const selectedCategory = categories.find(
          (item) => item._id === category
        );

        // Store the category name
        if (selectedCategory) {
          setCategoryName(selectedCategory.name);
        } else {
          setCategoryName("Category");
        }

      } catch (error) {
        console.log(error);
        setError("Unable to load category products.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [category]);

  if (loading) {
    return (
      <div className="bg-white py-20 text-center dark:bg-gray-950">
        <h2 className="text-2xl font-bold text-stone-900 dark:text-white">
          Loading Products...
        </h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white py-20 text-center dark:bg-gray-950">
        <p className="text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-7xl bg-white px-6 py-12 text-stone-900 dark:bg-gray-950 dark:text-white">

      {/* Category Heading */}

      <section className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-violet-700 dark:text-violet-400">
          Browse Collection
        </p>

        <h1 className="mt-2 text-4xl font-bold capitalize text-stone-900 dark:text-white">
          {categoryName}
        </h1>

        <p className="mt-4 text-stone-600 dark:text-gray-400">
          Discover products from this collection.
        </p>
      </section>

      {/* Products */}

      {products.length === 0 ? (
        <p className="text-stone-600 dark:text-gray-400">
          No products available in this category.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {products.map((product) => (
            <Link
              key={product._id}
              to={`/products/${product._id}`}
              className="group"
            >

              {/* Product Image */}

              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-stone-100 transition group-hover:bg-violet-100 dark:bg-gray-900 dark:group-hover:bg-gray-800">

                {product.image ? (
                  <img
                    src={
                      product.image.startsWith("http")
                        ? product.image
                        : `http://localhost:5000${product.image}`
                    }
                    alt={product.name}
                    className="h-full w-full object-contain p-4"
                  />
                ) : (
                  <span className="text-7xl">🛍️</span>
                )}

              </div>

              {/* Product Information */}

              <h2 className="mt-4 font-semibold text-stone-900 dark:text-white">
                {product.name}
              </h2>

              <p className="mt-2 text-stone-600 dark:text-gray-400">
                {new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: product.currency || "INR",
                }).format(product.price || 0)}
              </p>

              <p className="mt-2 text-sm text-stone-500 dark:text-gray-500">
                ⭐ {product.rating || "No rating"}
              </p>

              <p className="mt-2 text-sm text-stone-500 dark:text-gray-400">
                {product.in_stock ? "In Stock" : "Out of Stock"}
              </p>

            </Link>
          ))}

        </div>
      )}

    </main>
  );
}