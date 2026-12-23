import { parse } from "csv-parse/sync";

const CSV_URL =
  "https://raw.githubusercontent.com/pazhanir/product-images/main/product_datasets.csv";

const testOriginalImages = async () => {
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

    if (!product) {
      console.log("Product not found");
      return;
    }

    const imageUrls = product.images
      .split(",")
      .map((url) => url.trim());

    for (const url of imageUrls) {
      try {
        const imageResponse = await fetch(url, {
          method: "HEAD",
        });

        console.log(
          imageResponse.status,
          imageResponse.ok,
          url
        );
      } catch (error) {
        console.log("Image request failed:", url);
      }
    }
  } catch (error) {
    console.error(error);
  }
};

testOriginalImages();