
import { Link } from "react-router-dom";
import { getBackendAssetUrl } from "../../services/BackendUrl";

const getImageUrl = (image) => {
  if (!image) return "/placeholder.png";

  if (image.startsWith("http")) {
    return image;
  }

  return getBackendAssetUrl(image);
};

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price || 0);
};

export default function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "rounded-br-none bg-violet-700 text-white"
            : "rounded-bl-none bg-white text-gray-800 shadow-sm dark:bg-gray-700 dark:text-white"
        }`}
      >
        <div className="whitespace-pre-wrap break-words">
          {message.text}
        </div>

        {!isUser &&
          message.products &&
          message.products.length > 0 && (
            <div className="mt-3 space-y-3">
              {message.products.map((product) => (
                <div
                  key={product._id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-800 shadow-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                >
                  <img
                    src={getImageUrl(product.image)}
                    alt={product.name}
                    className="h-36 w-full bg-gray-100 object-contain"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/placeholder.png";
                    }}
                  />

                  <div className="p-3">
                    <h3 className="line-clamp-2 font-semibold">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-lg font-bold text-violet-700 dark:text-violet-400">
                      {formatPrice(product.price)}
                    </p>

                    {product.stock !== undefined && (
                      <p
                        className={`mt-1 text-xs ${
                          product.stock > 0
                            ? "text-green-600"
                            : "text-red-500"
                        }`}
                      >
                        {product.stock > 0
                          ? `In Stock (${product.stock} available)`
                          : "Out of Stock"}
                      </p>
                    )}

                    <Link
                      to={`/products/${product._id}`}
                      className="mt-3 block rounded-lg bg-violet-700 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-violet-800"
                    >
                      View Product
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
