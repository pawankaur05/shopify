import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/Api";

const clothingSizes = ["XS", "S", "M", "L", "XL", "XXL"];
const numericSizes = [
  "26", "27", "28", "29", "30", "31",
  "32", "33", "34", "35", "36",
];
const otherSizes = ["Free Size"];

const EditProduct = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [product, setProduct] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    description: "",
    image: "",
    sizes: [],
  });

  const [categories, setCategories] = useState([]);
  const [preview, setPreview] = useState(null);
  const [customSize, setCustomSize] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch product and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [productResponse, categoryResponse] =
          await Promise.all([
            api.get(`/products/${id}`),
            api.get("/categories"),
          ]);

        const fetchedProduct =
          productResponse.data.product ||
          productResponse.data;

        const fetchedCategories =
          categoryResponse.data.categories || [];

        setCategories(fetchedCategories);

        setProduct({
          name: fetchedProduct.name || "",

          category:
            fetchedProduct.category?._id ||
            fetchedProduct.category ||
            "",

          price: fetchedProduct.price ?? "",
          stock: fetchedProduct.stock ?? "",
          description: fetchedProduct.description || "",

          image:
            fetchedProduct.images?.[0] ||
            fetchedProduct.image ||
            "",

          sizes: Array.isArray(fetchedProduct.sizes)
            ? fetchedProduct.sizes
            : [],
        });
      } catch (error) {
        console.error("Fetch Product Error:", error);

        setError(
          error.response?.data?.message ||
            "Unable to fetch product details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Clean up temporary image preview
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      if (preview) {
        URL.revokeObjectURL(preview);
      }

      setProduct((prev) => ({
        ...prev,
        image: file,
      }));

      setPreview(URL.createObjectURL(file));
    }
  };

  // Select or remove a size
  const toggleSize = (size) => {
    setProduct((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((item) => item !== size)
        : [...prev.sizes, size],
    }));
  };

  // Add custom size
  const addCustomSize = () => {
    const size = customSize.trim().toUpperCase();

    if (!size || product.sizes.includes(size)) {
      return;
    }

    setProduct((prev) => ({
      ...prev,
      sizes: [...prev.sizes, size],
    }));

    setCustomSize("");
  };

  // Update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const formData = new FormData();

      formData.append("name", product.name);
      formData.append("category", product.category);
      formData.append("price", product.price);
      formData.append("stock", product.stock);
      formData.append("description", product.description);

      if (product.image instanceof File) {
        formData.append("image", product.image);
      }

      product.sizes.forEach((size) => {
        formData.append("sizes", size);
      });

      const response = await api.put(
        `/products/${id}`,
        formData
      );

      console.log("Updated Product:", response.data);

      alert("Product updated successfully!");

      navigate("/admin/products");
    } catch (error) {
      console.error("Update Product Error:", error);

      setError(
        error.response?.data?.message ||
          "Unable to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#e8e2d9] bg-white/80 px-4 py-3.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100/70 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white dark:focus:border-violet-500 dark:focus:ring-violet-900/30";

  const labelClass =
    "mb-2.5 block text-sm font-semibold tracking-wide text-gray-700 dark:text-gray-200";

  const renderSizeGroup = (title, sizes) => (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-gray-400 dark:text-gray-500">
        {title}
      </p>

      <div className="flex flex-wrap gap-2.5">
        {sizes.map((size) => {
          const selected = product.sizes.includes(size);

          return (
            <button
              key={size}
              type="button"
              onClick={() => toggleSize(size)}
              className={`min-w-12 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                selected
                  ? "border-violet-600 bg-violet-600 text-white shadow-lg shadow-violet-200/60 dark:shadow-violet-950/40"
                  : "border-[#e8e2d9] bg-white/80 text-gray-600 hover:border-violet-300 hover:bg-violet-50 dark:border-slate-700 dark:bg-slate-900/70 dark:text-gray-300 dark:hover:bg-slate-800"
              }`}
            >
              {size}
            </button>
          );
        })}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f6f3ee] dark:bg-[#101522]">
        <div className="rounded-2xl border border-white bg-white/80 px-8 py-6 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

          <p className="font-semibold text-gray-700 dark:text-gray-200">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  if (error && !product.name) {
    return (
      <div className="min-h-[70vh] bg-[#f6f3ee] px-6 py-10 dark:bg-[#101522]">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#f6f3ee] px-4 py-8 sm:px-7 lg:px-10 xl:px-14 dark:bg-[#101522]">
      <div className="mx-auto w-full max-w-[1800px]">

        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-violet-600">
              Product Management
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-[#25232b] sm:text-4xl dark:text-white">
              Edit Product
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Update your existing product information and availability.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="w-fit rounded-xl border border-[#e5ded3] bg-white/80 px-5 py-3 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-violet-300 hover:text-violet-600 dark:border-slate-700 dark:bg-slate-900 dark:text-gray-300"
          >
            ← Back to Products
          </button>
        </div>

        <form onSubmit={handleSubmit} className="w-full">

          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1.8fr)_minmax(320px,0.8fr)]">

            {/* Left Section */}
            <div className="space-y-7">

              {/* Basic Information */}
              <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">
                <div className="mb-7 border-b border-[#eee9e1] pb-5 dark:border-slate-800">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Basic Information
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Edit the essential details of your product.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                  <div className="md:col-span-2">
                    <label className={labelClass}>
                      Product Name
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={product.name}
                      onChange={handleChange}
                      placeholder="Enter product name"
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Product Category
                    </label>

                    <select
                      name="category"
                      value={product.category}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    >
                      <option value="">Select Category</option>

                      {categories.map((category) => (
                        <option
                          key={category._id}
                          value={category._id}
                        >
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Product Price (₹)
                    </label>

                    <input
                      type="number"
                      name="price"
                      value={product.price}
                      onChange={handleChange}
                      placeholder="Enter selling price"
                      min="0"
                      step="0.01"
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Available Stock
                    </label>

                    <input
                      type="number"
                      name="stock"
                      value={product.stock}
                      onChange={handleChange}
                      placeholder="Enter stock quantity"
                      min="0"
                      step="1"
                      className={inputClass}
                      required
                    />
                  </div>

                </div>
              </section>

              {/* Product Sizes */}
              <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">
                <div className="mb-7 border-b border-[#eee9e1] pb-5">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Product Sizes
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Update the available sizes for this product.
                  </p>
                </div>

                <div className="space-y-7">
                  {renderSizeGroup("Clothing Sizes", clothingSizes)}

                  <div className="border-t border-[#eee9e1] pt-6 dark:border-slate-800">
                    {renderSizeGroup("Numeric Sizes", numericSizes)}
                  </div>

                  <div className="border-t border-[#eee9e1] pt-6 dark:border-slate-800">
                    {renderSizeGroup("Other", otherSizes)}
                  </div>

                  <div className="border-t border-[#eee9e1] pt-6 dark:border-slate-800">
                    <label className={labelClass}>
                      Add Custom Size
                    </label>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        value={customSize}
                        onChange={(e) => setCustomSize(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addCustomSize();
                          }
                        }}
                        placeholder="e.g. 38, 3XL, 40 inches"
                        className={inputClass}
                      />

                      <button
                        type="button"
                        onClick={addCustomSize}
                        className="shrink-0 rounded-xl bg-[#25232b] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-700 dark:bg-violet-600 dark:hover:bg-violet-500"
                      >
                        + Add Size
                      </button>
                    </div>
                  </div>

                  {product.sizes.length > 0 && (
                    <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-5 dark:border-violet-900/40 dark:bg-violet-950/20">
                      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                        Selected Sizes ({product.sizes.length})
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {product.sizes.map((size) => (
                          <span
                            key={size}
                            className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm dark:bg-slate-800 dark:text-gray-200"
                          >
                            {size}

                            <button
                              type="button"
                              onClick={() => toggleSize(size)}
                              className="text-gray-400 transition hover:text-red-500"
                              aria-label={`Remove ${size}`}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {product.sizes.length === 0 && (
                    <p className="text-sm text-gray-400">
                      No sizes selected. Choose sizes above if this product has size variations.
                    </p>
                  )}
                </div>
              </section>

              {/* Description */}
              <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-8 dark:border-slate-800 dark:bg-slate-900/80">
                <div className="mb-7 border-b border-[#eee9e1] pb-5 dark:border-slate-800">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Product Description
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Update the product description and features.
                  </p>
                </div>

                <textarea
                  name="description"
                  value={product.description}
                  onChange={handleChange}
                  placeholder="Write a detailed product description..."
                  rows="7"
                  className={`${inputClass} resize-y`}
                  required
                />
              </section>

            </div>

            {/* Right Section */}
            <div>
              <section className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-[0_15px_45px_rgba(70,55,35,0.06)] backdrop-blur-xl sm:p-7 dark:border-slate-800 dark:bg-slate-900/80 xl:sticky xl:top-28">

                <div className="mb-6 border-b border-[#eee9e1] pb-5 dark:border-slate-800">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Product Image
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Update the photograph of your product.
                  </p>
                </div>

                <label className="flex min-h-[260px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#ddd5c9] bg-[#faf8f4] p-5 text-center transition hover:border-violet-400 hover:bg-violet-50/40 dark:border-slate-700 dark:bg-slate-950/50 dark:hover:bg-slate-800">
                  {(preview || product.image) ? (
                    <img
                      src={
                        preview ||
                        (product.image?.startsWith("http")
                          ? product.image
                          : `http://localhost:5000${product.image}`)
                      }
                      alt="Product Preview"
                      className="h-64 w-full rounded-xl object-contain"
                    />
                  ) : (
                    <>
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-[5px_5px_15px_#e8e3dc,-5px_-5px_15px_#ffffff] dark:bg-slate-800 dark:shadow-none">
                        📷
                      </div>

                      <p className="font-semibold text-gray-700 dark:text-gray-200">
                        Click to upload an image
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        PNG, JPG or WEBP
                      </p>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                <p className="mt-3 text-center text-xs text-gray-400">
                  Select a new image to replace the existing one.
                </p>

                {/* Product Summary */}
                <div className="mt-7 rounded-2xl bg-[#f5f1eb] p-5 dark:bg-slate-800/70">
                  <p className="mb-4 text-xs font-bold uppercase tracking-[0.15em] text-gray-500 dark:text-gray-400">
                    Product Summary
                  </p>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500 dark:text-gray-400">
                        Product
                      </span>

                      <span className="max-w-[60%] truncate font-semibold text-gray-800 dark:text-white">
                        {product.name || "Not added"}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">
                        Price
                      </span>

                      <span className="font-semibold text-gray-800 dark:text-white">
                        {product.price ? `₹${product.price}` : "—"}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">
                        Stock
                      </span>

                      <span className="font-semibold text-gray-800 dark:text-white">
                        {product.stock || "0"}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">
                        Available Sizes
                      </span>

                      <span className="font-semibold text-gray-800 dark:text-white">
                        {product.sizes.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="mt-7 flex flex-col gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-xl bg-violet-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-violet-200/60 transition hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-violet-300/60 disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-none"
                  >
                    {saving ? "Saving Changes..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("/admin/products")}
                    className="w-full rounded-xl border border-[#e5ded3] bg-white px-6 py-3.5 text-sm font-semibold text-gray-600 transition hover:bg-[#f5f1eb] dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300 dark:hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                </div>

              </section>
            </div>

          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;