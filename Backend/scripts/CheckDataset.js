import { parse } from "csv-parse/sync";

const CSV_URL =
  "https://raw.githubusercontent.com/pazhanir/product-images/main/product_datasets.csv";

const checkDataset = async () => {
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

    console.log("Total rows:", rows.length);

    console.log("CSV column names:");
    console.log(Object.keys(rows[0] || {}));

    console.log("First product record:");
    console.log(rows[0]);

    console.log("Second product record:");
    console.log(rows[1]);

  } catch (error) {
    console.log("Dataset checking error:", error);
  }
};

checkDataset();