
import mongoose from "mongoose";
import Product from "../models/Product.js";

const createSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

const parseArray = (value) => {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [value];
    } catch {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
};

const parseBoolean = (value) => {
  return value === true || value === "true";
};

const parseNumber = (value) => {
  if (value === "" || value === null || value === undefined) {
    return undefined;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : NaN;
};

const validGenders = ["Men", "Women", "Kids", "Unisex"];


// Get All Products
export const getAllProducts = async (req, res) => {
  try {
    const { search, category, gender, featured, sort } = req.query;

    const filter = {
      isActive: true,
    };

    // Search by product name and brand
    if (search && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { brand: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Filter by category
    if (category) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          message: "Invalid category ID.",
        });
      }

      filter.category = category;
    }

    // Filter by gender
    if (gender) {
      if (!validGenders.includes(gender)) {
        return res.status(400).json({
          message: "Invalid gender.",
        });
      }

      filter.gender = gender;
    }

    // Filter featured products
    if (featured === "true") {
      filter.featured = true;
    }

    // Fetch products
    let query = Product.find(filter).populate(
      "category",
      "name slug image"
    );

    // Sort products
    if (sort === "price-low") {
      query = query.sort({ price: 1 });
    } else if (sort === "price-high") {
      query = query.sort({ price: -1 });
    } else {
      query = query.sort({ createdAt: -1 });
    }

    const products = await query;

    res.status(200).json({
      count: products.length,
      products,
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch products.",
      error: error.message,
    });
  }
};


// Get Single Product
export const getProductById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true,
    }).populate("category", "name slug image");

    if (!product) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    res.status(200).json({
      product,
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch product.",
      error: error.message,
    });
  }
};


// Add Product
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      originalPrice,
      category,
      gender,
      brand,
      stock,
      sizes,
      colors,
      featured,
      images,
      currency,
    } = req.body;

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({
        message: "Name, description, price and category are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        message: "Invalid category ID.",
      });
    }

    // Validate gender
    const productGender = gender || "Unisex";

    if (!validGenders.includes(productGender)) {
      return res.status(400).json({
        message: "Invalid gender.",
      });
    }

    const parsedPrice = parseNumber(price);

    const parsedOriginalPrice =
      originalPrice === undefined || originalPrice === ""
        ? parsedPrice
        : parseNumber(originalPrice);

    const parsedStock = stock === undefined ? 0 : parseNumber(stock);

    if (
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      !Number.isFinite(parsedOriginalPrice) ||
      parsedOriginalPrice < 0 ||
      !Number.isFinite(parsedStock) ||
      parsedStock < 0
    ) {
      return res.status(400).json({
        message:
          "Price, original price and stock must be valid non-negative numbers.",
      });
    }

    const uploadedImage = req.file
      ? `/uploads/products/${req.file.filename}`
      : req.body.image;

    const productImages = [
      ...new Set([
        ...parseArray(images),
        ...(uploadedImage ? [uploadedImage] : []),
      ]),
    ];

    const image = uploadedImage || productImages[0];

    if (!image) {
      return res.status(400).json({
        message: "Product image is required.",
      });
    }

    const product = await Product.create({
      name: name.trim(),
      slug: `${createSlug(name)}-${Date.now()}`,
      description,
      price: parsedPrice,
      originalPrice: parsedOriginalPrice,
      image,
      images: productImages,
      category,
      gender: productGender,
      brand: brand || "",
      stock: parsedStock,
      sizes: parseArray(sizes),
      colors: parseArray(colors),
      featured: parseBoolean(featured),
      currency: currency || "INR",
    });

    res.status(201).json({
      message: "Product added successfully.",
      product,
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to add product.",
      error: error.message,
    });
  }
};


// Update Product
export const updateProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "price",
      "originalPrice",
      "category",
      "gender",
      "brand",
      "stock",
      "sizes",
      "colors",
      "featured",
      "isActive",
      "images",
      "currency",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Validate gender before assigning updates
    if (updates.gender !== undefined) {
      if (!validGenders.includes(updates.gender)) {
        return res.status(400).json({
          message: "Invalid gender.",
        });
      }
    }

    // Update slug if name changes
    if (updates.name !== undefined) {
      if (!updates.name.trim()) {
        return res.status(400).json({
          message: "Product name cannot be empty.",
        });
      }

      updates.slug = `${createSlug(updates.name)}-${Date.now()}`;
    }

    // Validate price
    if (updates.price !== undefined) {
      updates.price = parseNumber(updates.price);

      if (!Number.isFinite(updates.price) || updates.price < 0) {
        return res.status(400).json({
          message: "Invalid product price.",
        });
      }
    }

    // Validate original price
    if (updates.originalPrice !== undefined) {
      updates.originalPrice = parseNumber(updates.originalPrice);

      if (
        !Number.isFinite(updates.originalPrice) ||
        updates.originalPrice < 0
      ) {
        return res.status(400).json({
          message: "Invalid original price.",
        });
      }
    }

    // Validate stock
    if (updates.stock !== undefined) {
      updates.stock = parseNumber(updates.stock);

      if (!Number.isFinite(updates.stock) || updates.stock < 0) {
        return res.status(400).json({
          message: "Invalid stock quantity.",
        });
      }
    }

    // Validate category
    if (updates.category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(updates.category)) {
        return res.status(400).json({
          message: "Invalid category ID.",
        });
      }
    }

    // Parse arrays
    if (updates.sizes !== undefined) {
      updates.sizes = parseArray(updates.sizes);
    }

    if (updates.colors !== undefined) {
      updates.colors = parseArray(updates.colors);
    }

    if (updates.images !== undefined) {
      updates.images = parseArray(updates.images);
    }

    // Parse boolean values
    if (updates.featured !== undefined) {
      updates.featured = parseBoolean(updates.featured);
    }

    if (updates.isActive !== undefined) {
      updates.isActive = parseBoolean(updates.isActive);
    }

    // Handle uploaded image
    if (req.file) {
      updates.image = `/uploads/products/${req.file.filename}`;

      if (!updates.images) {
        updates.images = [...product.images];
      }

      if (!updates.images.includes(updates.image)) {
        updates.images.unshift(updates.image);
      }
    }

    // Apply validated updates
    Object.assign(product, updates);

    await product.save();

    res.status(200).json({
      message: "Product updated successfully.",
      product,
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to update product.",
      error: error.message,
    });
  }
};


// Delete Product (Soft Delete)
export const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    product.isActive = false;

    await product.save();

    res.status(200).json({
      message: "Product deleted successfully.",
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to delete product.",
      error: error.message,
    });
  }
};


// Search Products
export const searchProducts = async (req, res) => {
  try {
    const { search, category, gender } = req.query;

    const filter = {
      isActive: true,
    };

    // Search by product name, description or brand
    if (search && search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { brand: searchRegex },                        //if that word is included in any of then it is returned
      ];
    }

    // Filter by category
    if (category) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          message: "Invalid category ID.",
        });
      }

      filter.category = category;
    }

    // Filter by gender
    if (gender) {
      if (!validGenders.includes(gender)) {
        return res.status(400).json({
          message: "Invalid gender.",
        });
      }

      filter.gender = gender;
    }

    const products = await Product.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Products found successfully.",
      count: products.length,
      products,
    });

  } catch (error) {
    console.error("Search products error:", error);

    return res.status(500).json({
      message: "Unable to search products.",
      error: error.message,
    });
  }
};
