
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

import "dotenv/config";
import mongoose from "mongoose";
import { parse } from "csv-parse/sync";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import Product from "../models/Product.js";

const CSV_URL =
  "https://raw.githubusercontent.com/pazhanir/product-images/main/product_datasets.csv";

// Keep true until the report has been reviewed.
const DRY_RUN = false;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const createSlug = (value = "") => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

const normalizeText = (value = "") => {
  return String(value)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .toLowerCase();
};



const detectGender = (row) => {
  const category = normalizeText(row.category_group || "");
  const subcategory = normalizeText(row.subcategory || "");

  // Get the actual product name separately.
  const productName = normalizeText(
    row.product_description || row.title || ""
  );

  // STEP 1: Give priority to Kids.
  // For example: "Unisex Kids Navy Blue Running Shoes" => Kids.
  if (
    /\b(kids|children|child|boys|boy|girls|girl)\b/.test(productName)
  ) {
    return "Kids";
  }

  // STEP 2: Detect Men and Women from the product name.
  const namePatterns = {
    Men: /\b(men|mens|man|male)\b/,
    Women: /\b(women|womens|woman|female)\b/,
  };

  const nameMatches = Object.entries(namePatterns)
    .filter(([, pattern]) => pattern.test(productName))
    .map(([gender]) => gender);

  // If both Men and Women appear, send for manual review.
  if (nameMatches.length > 1) {
    return null;
  }

  // If exactly one gender appears, use it.
  if (nameMatches.length === 1) {
    return nameMatches[0];
  }

  // STEP 3: Check explicitly Unisex products.
  if (/\bunisex\b/.test(productName)) {
    return "Unisex";
  }

  // STEP 4: Check the category as a fallback.
  if (category === "mens clothing") return "Men";
  if (category === "womens clothing") return "Women";
  if (category === "kids clothing") return "Kids";
  if (category === "unisex clothing") return "Unisex";

  // STEP 5: Special footwear classification.
  if (["heels", "flats"].includes(subcategory)) {
    return "Women";
  }

  if (subcategory === "casual shoes") {
    return "Unisex";
  }

  // STEP 6: Check subcategory and product description.
  const text = normalizeText(
    `${row.subcategory || ""} ${row.product_description || ""}`
  );

  const patterns = {
    Men: /\b(men|mens|man|male)\b/,
    Women: /\b(women|womens|woman|female)\b/,
    Kids: /\b(kids|children|child|boys|boy|girls|girl)\b/,
    Unisex: /\bunisex\b/,
  };

  const detected = Object.entries(patterns)
    .filter(([, pattern]) => pattern.test(text))
    .map(([gender]) => gender);

  if (detected.includes("Kids")) {
    return "Kids";
  }

  if (detected.length === 1) {
    return detected[0];
  }

  if (detected.length > 1) {
    return null;
  }

  // STEP 7: General categories.
  const generalCategories = [
    "home and living",
    "bags and wallets",
    "beauty and personal care",
    "sports and fitness",
    "electronics",
    "jewelry",
    "fashion accessories",
  ];

  if (generalCategories.includes(category)) {
    return "Unisex";
  }

  // STEP 8: Unknown products require manual review.
  return null;
};
const updateProductGender = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully.");

    // STEP 1: Download CSV.
    console.log("\nDownloading product dataset...");

    const response = await fetch(CSV_URL);

    if (!response.ok) {
      throw new Error("Unable to download CSV dataset.");
    }

    const csvText = await response.text();

    const rows = parse(csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    console.log("Total CSV records:", rows.length);

    // STEP 2: Prepare product slugs.
    console.log("\nPreparing product slugs...");

    const preparedRows = rows
      .filter((row) => row.product_id)
      .map((row) => {
        const productName = row.product_description || row.title;

        return {
          slug: createSlug(`${productName}-${row.product_id}`),
          gender: detectGender(row),
          productName,
          category: row.category_group || "",
          subcategory: row.subcategory || "",
        };
      });

    const slugs = preparedRows.map((row) => row.slug);

    // STEP 3: Fetch existing products in one query.
    console.log("\nFetching existing products from MongoDB...");

    const existingProducts = await Product.find({
      slug: { $in: slugs },
    })
      .select("_id slug name")
      .lean();

    const productMap = new Map(
      existingProducts.map((product) => [
        product.slug,
        product,
      ])
    );

    console.log("Products found in MongoDB:", existingProducts.length);

    // STEP 4: Classify products.
    console.log("\nClassifying products...");

    let classified = 0;
    let notFound = 0;
    let requiringReview = 0;

    const bulkOperations = [];
    const reviewProducts = [];
    const preview = [];

    const genderCounts = {
      Men: 0,
      Women: 0,
      Kids: 0,
      Unisex: 0,
    };

    for (const row of preparedRows) {
      const product = productMap.get(row.slug);

      if (!product) {
        notFound++;
        continue;
      }

      if (!row.gender) {
        requiringReview++;

        reviewProducts.push({
          product: row.productName,
          category: row.category,
          subcategory: row.subcategory,
          reason: "Unclear or conflicting gender information",
        });

        continue;
      }

      classified++;
      genderCounts[row.gender]++;

      if (row.gender === "Men") {
  console.log("MEN:", row.productName, "|", row.category, "|", row.subcategory);
}

      if (preview.length < 20) {
        preview.push({
          product: product.name,
          gender: row.gender,
        });
      }

      bulkOperations.push({
        updateOne: {
          filter: { _id: product._id },
          update: {
            $set: { gender: row.gender },
          },
        },
      });
    }

    // STEP 5: Apply updates only when DRY_RUN is false.
    if (!DRY_RUN && bulkOperations.length > 0) {
      console.log("\nApplying gender updates...");

      for (let i = 0; i < bulkOperations.length; i += 500) {
        const batch = bulkOperations.slice(i, i + 500);

        await Product.bulkWrite(batch, {
          ordered: false,
        });

        console.log(
          `Updated ${Math.min(
            i + batch.length,
            bulkOperations.length
          )} of ${bulkOperations.length} products`
        );
      }
    }

    // STEP 6: Save all review products into JSON.
    const reportPath = path.join(
      __dirname,
      "gender-review-report.json"
    );

    fs.writeFileSync(
      reportPath,
      JSON.stringify(reviewProducts, null, 2),
      "utf-8"
    );

    // STEP 7: Display migration report.
    console.log("\n========== MIGRATION REPORT ==========");

    console.log("Total CSV records:", rows.length);
    console.log("Products found in database:", existingProducts.length);
    console.log("Products classified:", classified);
    console.log("Products not found:", notFound);
    console.log("Products requiring review:", requiringReview);

    console.log("\nGender classification:");

    console.table(genderCounts);

    console.log("\nFirst 20 classified products:");

    console.table(preview);

    console.log("\nFirst 20 products requiring manual review:");

    console.table(reviewProducts.slice(0, 20));

    const reviewCategoryCounts = {};

for (const product of reviewProducts) {
  const key = `${product.category} / ${product.subcategory}`;

  reviewCategoryCounts[key] =
    (reviewCategoryCounts[key] || 0) + 1;
}

console.log("\nProducts requiring review by category:");

console.table(
  Object.entries(reviewCategoryCounts).map(
    ([category, count]) => ({
      category,
      count,
    })
  )
);

    console.log("\nComplete review report saved at:");

    console.log(reportPath);

    console.log("\nDry run:", DRY_RUN);

    if (DRY_RUN) {
      console.log(
        "\nNo database changes were made. Review the report before applying."
      );
    } else {
      console.log("\nGender migration completed successfully.");
    }

    console.log("\n======================================");
  } catch (error) {
    console.error("\nGender migration failed:", error);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    console.log("\nMongoDB connection closed.");
  }
};

updateProductGender();
