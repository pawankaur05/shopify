const validateProduct = (req) => {
  const {
    name,
    description,
    price,
    originalPrice,
    category,
    stock,
  } = req.body;

  const errors = [];

  if (!name || !name.trim()) {
    errors.push("Product name is required");
  }

  if (!description || !description.trim()) {
    errors.push("Product description is required");
  }

  if (
    price === undefined ||
    price === "" ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0
  ) {
    errors.push("Enter a valid product price");
  }

  if (
    originalPrice !== undefined &&
    originalPrice !== "" &&
    (!Number.isFinite(Number(originalPrice)) ||
      Number(originalPrice) < 0)
  ) {
    errors.push("Enter a valid original price");
  }

  if (!category || !category.trim()) {
    errors.push("Product category is required");
  }

  if (
    stock === undefined ||
    stock === "" ||
    !Number.isInteger(Number(stock)) ||
    Number(stock) < 0
  ) {
    errors.push("Enter a valid stock quantity");
  }

  return errors;
};

export default validateProduct;