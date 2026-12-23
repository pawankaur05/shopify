import Product from "../models/Product.js";

// Get All Inventory
export const getInventoryService = async () => {
  return await Product.find({
    isActive: true,
  })
    .select("name image price stock category")
    .populate("category", "name")
    .sort({ stock: 1 });
};

// Get Low Stock Products
export const getLowStockService = async (threshold = 5) => {
  return await Product.find({
    isActive: true,
    stock: {
      $lte: threshold,
    },
  })
    .select("name image price stock category")
    .populate("category", "name")
    .sort({ stock: 1 });
};

// Update Product Stock
export const updateStockService = async (
  productId,
  quantity
) => {
  const product = await Product.findByIdAndUpdate(
    productId,
    {
      stock: quantity,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
};

// Reduce Product Stock
export const reduceStockService = async (
  productId,
  quantity
) => {
  const product = await Product.findOneAndUpdate(
    {
      _id: productId,
      stock: {
        $gte: quantity,
      },
    },
    {
      $inc: {
        stock: -quantity,
      },
    },
    {
      new: true,
    }
  );

  if (!product) {
    throw new Error(
      "Product not found or insufficient stock"
    );
  }

  return product;
};