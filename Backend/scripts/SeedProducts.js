import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

import "dotenv/config";
import mongoose from "mongoose";
import { parse } from "csv-parse/sync";

import Product from "../models/Product.js";
import Category from "../models/Category.js";

const CSV_URL =
  "https://raw.githubusercontent.com/pazhanir/product-images/main/product_datasets.csv";

// USD to INR conversion rate
const USD_TO_INR_RATE = 92.40;

const formatName = (value = "") => {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const createSlug = (value = "") => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// Extract numeric price
const getPrice = (value) => {
  if (!value) return 0;

  const cleanedValue = String(value).replace(/[^0-9.]/g, "");

  return Number(cleanedValue) || 0;
};

// Convert source price into INR
const convertToINR = (price, currency) => {
  const normalizedCurrency = String(currency || "USD")
    .trim()
    .toUpperCase();

  if (
    normalizedCurrency === "USD" ||
    normalizedCurrency === "$"
  ) {
    return Math.round(price * USD_TO_INR_RATE);
  }

  if (
    normalizedCurrency === "INR" ||
    normalizedCurrency === "₹"
  ) {
    return Math.round(price);
  }

  throw new Error(
    `Unsupported currency found: ${normalizedCurrency}`
  );
};

const parseSizes = (value) => {
  try {
    const parsed = JSON.parse(value || "[]");

    return parsed
      .map((item) => item.size)
      .filter(Boolean);
  } catch {
    return [];
  }
};

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    const response = await fetch(CSV_URL);

    if (!response.ok) {
      throw new Error("Unable to download product dataset");
    }

    const csvText = await response.text();

    const rows = parse(csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    console.log("Total CSV records:", rows.length);

    const categoryMap = new Map();
    const productOperations = [];

    for (const row of rows) {
      const {
        product_id,
        title,
        product_description,
        initial_price,
        final_price,
        currency,
        category_group,
        subcategory,
        images,
        sizes,
      } = row;

      if (!product_id || !category_group || !images) {
        continue;
      }

      // Extract product image URLs
      const imageUrls = images
        .split(",")
        .map((url) => url.trim())
        .filter((url) => url.startsWith("http"));

      if (imageUrls.length === 0) {
        continue;
      }

      // Create or find category
      const categoryName = formatName(category_group);
      const categorySlug = createSlug(categoryName);

      let category = categoryMap.get(categorySlug);

      if (!category) {
        category = await Category.findOneAndUpdate(
          { slug: categorySlug },
          {
            $setOnInsert: {
              name: categoryName,
              slug: categorySlug,
              description: `${categoryName} products`,
              image: imageUrls[0],
              isActive: true,
            },
          },
          {
            upsert: true,
            new: true,
          }
        );

        categoryMap.set(categorySlug, category);
      }

      // Extract original dataset prices
      const sourceFinalPrice = getPrice(final_price);
      const sourceInitialPrice = getPrice(initial_price);

      // Convert prices into INR
      const finalPrice = convertToINR(
        sourceFinalPrice,
        currency
      );

      const initialPrice = convertToINR(
        sourceInitialPrice,
        currency
      );

      const price = finalPrice || initialPrice;

      const originalPrice =
        initialPrice >= price ? initialPrice : price;

      if (!price) {
        continue;
      }

      // Create unique product slug
      const productSlug = createSlug(
        `${product_description || title}-${product_id}`
      );

      // Extract sizes
      const productSizes = parseSizes(sizes);

      // Prepare product data
      const product = {
        name: product_description || title,

        slug: productSlug,

        description:
          product_description ||
          `Explore our ${formatName(
            subcategory || category_group
          )} collection.`,

        price,
        originalPrice,

        // All imported products use INR
        currency: "INR",

        image: imageUrls[0],
        images: imageUrls,

        category: category._id,

        brand: title || "",

        stock: 20,

        sizes: productSizes,
        colors: [],

        featured: false,
        isActive: true,
      };

      productOperations.push({
        updateOne: {
          filter: { slug: productSlug },
          update: { $set: product },
          upsert: true,
        },
      });
    }

    console.log("Categories found:", categoryMap.size);

    console.log(
      "Products prepared:",
      productOperations.length
    );

    // Insert or update products in batches
    for (let i = 0; i < productOperations.length; i += 500) {
      const batch = productOperations.slice(i, i + 500);

      await Product.bulkWrite(batch, {
        ordered: false,
      });

      console.log(
        `Processed ${Math.min(
          i + 500,
          productOperations.length
        )} products`
      );
    }

    console.log("Product import completed successfully!");

    console.log("All imported product prices are in INR.");

  } catch (error) {
    console.error("Product import failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProducts();