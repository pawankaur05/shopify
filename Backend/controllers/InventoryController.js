import Product from "../models/Product.js";


// Get All Inventory
export const getInventory = async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
    })
      .select("name image price stock category")
      .populate("category", "name")
      .sort({ stock: 1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory",
      error: error.message,
    });
  }
};


// Get Low Stock Products
export const getLowStockProducts = async (req, res) => {
  try {
    const threshold = Number(req.query.threshold) || 5;

    const products = await Product.find({
      isActive: true,
      stock: {
        $lte: threshold,
      },
    })
      .select("name image price stock category")
      .populate("category", "name")
      .sort({ stock: 1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch low stock products",
      error: error.message,
    });
  }
};


// Update Product Stock
export const updateInventoryStock = async (req, res) => {
  try {
    const { stock } = req.body;

    if (
      stock === undefined ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid stock quantity",
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        stock: Number(stock),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Inventory updated successfully",
      product,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update inventory",
      error: error.message,
    });
  }
};