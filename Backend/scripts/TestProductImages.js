import { parse } from "csv-parse/sync";

const CSV_URL =
  "https://raw.githubusercontent.com/pazhanir/product-images/main/product_datasets.csv";

const testProductImages = async () => {
  try {
    const response = await fetch(CSV_URL);

    if (!response.ok) {
      throw new Error("Unable to download dataset");
    }

    const csvText = await response.text();

    const rows = parse(csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const product = rows.find(
      (row) => row.product_id === "17760038"
    );

    console.log("Product:", product);

    console.log("Product ID:", product?.product_id);

    console.log("Category Group:", product?.category_group);

    console.log("Subcategory:", product?.subcategory);

    console.log("Original Images:", product?.github_images);
  } catch (error) {
    console.error(error);
  }
};

testProductImages();