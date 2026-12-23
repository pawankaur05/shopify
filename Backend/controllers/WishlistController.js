import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";

// Get Wishlist
export const getWishlist = async (req, res) => {
  try {
    console.log("Logged-in user ID:", req.user._id);

    let wishlist = await Wishlist.findOne({
      user: req.user._id,
    }).populate("products");

    console.log("Found wishlist:", wishlist);
    console.log("Products:", wishlist?.products);

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user._id,
        products: [],
      });
    }

    res.status(200).json({
      wishlist,
    });
  } catch (error) {
    console.error("Get wishlist error:", error);

    res.status(500).json({
      message: "Unable to fetch wishlist.",
      error: error.message,
    });
  }
};

// Add Product to Wishlist
export const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required.",
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    let wishlist = await Wishlist.findOne({
      user: req.user._id,
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user._id,
        products: [],
      });
    }

    const alreadyExists = wishlist.products.some(
      (id) => id.toString() === productId
    );

    if (alreadyExists) {
      return res.status(409).json({
        message: "Product already exists in wishlist.",
      });
    }

    wishlist.products.push(productId);

    await wishlist.save();
    await wishlist.populate("products");

    res.status(200).json({
      message: "Product added to wishlist.",
      wishlist,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to add product to wishlist.",
      error: error.message,
    });
  }
};

// Remove Product from Wishlist
export const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({
      user: req.user._id,
    });

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found.",
      });
    }

    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== productId
    );

    await wishlist.save();
    await wishlist.populate("products");

    res.status(200).json({
      message: "Product removed from wishlist.",
      wishlist,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to remove product.",
      error: error.message,
    });
  }
};

// Clear Wishlist
export const clearWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({
      user: req.user._id,
    });

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found.",
      });
    }

    wishlist.products = [];

    await wishlist.save();

    res.status(200).json({
      message: "Wishlist cleared successfully.",
      wishlist,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to clear wishlist.",
      error: error.message,
    });
  }
};