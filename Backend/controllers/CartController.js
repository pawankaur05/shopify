
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const MAX_PRODUCT_QUANTITY = 10;

// Get User Cart
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [],
      });
    }

    res.status(200).json({
      cart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch cart.",
      error: error.message,
    });
  }
};

// Add Product to Cart
export const addToCart = async (req, res) => {
  try {
    const {
      productId,
      quantity = 1,
      selectedSize = "",
      selectedColor = "",
    } = req.body;

    if (
      !productId ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1
    ) {
      return res.status(400).json({
        message: "Valid product ID and quantity are required.",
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

    let cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [],
      });
    }

    const requestedQuantity = Number(quantity);

    // Calculate existing quantity across all sizes and colours
    const existingProductQuantity = cart.items
      .filter(
        (item) => item.product.toString() === productId.toString()
      )
      .reduce((total, item) => total + item.quantity, 0);

    // Check maximum 10 units per product
    if (
      existingProductQuantity + requestedQuantity >
      MAX_PRODUCT_QUANTITY
    ) {
      return res.status(400).json({
        message: "You can order a maximum of 10 units of this product.",
      });
    }

    // Check available stock
    if (existingProductQuantity + requestedQuantity > product.stock) {
      return res.status(400).json({
        message: "Requested quantity exceeds available stock.",
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.product.toString() === productId.toString() &&
        item.selectedSize === selectedSize &&
        item.selectedColor === selectedColor
    );

    if (existingItem) {
      existingItem.quantity += requestedQuantity;
    } else {
      cart.items.push({
        product: productId,
        quantity: requestedQuantity,
        selectedSize,
        selectedColor,
      });
    }

    await cart.save();

    await cart.populate("items.product");

    res.status(200).json({
      message: "Product added to cart.",
      cart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to add product to cart.",
      error: error.message,
    });
  }
};

// Update Cart Quantity
export const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params;

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1
    ) {
      return res.status(400).json({
        message: "Quantity must be at least 1.",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found.",
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found.",
      });
    }

    const product = await Product.findById(item.product);

    if (!product || !product.isActive) {
      return res.status(404).json({
        message: "Product is no longer available.",
      });
    }

    // Calculate quantity of the same product in other cart entries
    const otherProductQuantity = cart.items
      .filter(
        (cartItem) =>
          cartItem.product.toString() === item.product.toString() &&
          cartItem._id.toString() !== item._id.toString()
      )
      .reduce((total, cartItem) => total + cartItem.quantity, 0);

    const newTotalQuantity =
      otherProductQuantity + Number(quantity);

    // Check maximum 10 units per product
    if (newTotalQuantity > MAX_PRODUCT_QUANTITY) {
      return res.status(400).json({
        message: "You can order a maximum of 10 units of this product.",
      });
    }

    // Check available stock
    if (newTotalQuantity > product.stock) {
      return res.status(400).json({
        message: "Requested quantity exceeds available stock.",
      });
    }

    item.quantity = Number(quantity);

    await cart.save();

    await cart.populate("items.product");

    res.status(200).json({
      message: "Cart quantity updated.",
      cart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to update cart.",
      error: error.message,
    });
  }
};

// Remove Product from Cart
export const removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found.",
      });
    }

    const item = cart.items.id(req.params.itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found.",
      });
    }

    item.deleteOne();

    await cart.save();

    await cart.populate("items.product");

    res.status(200).json({
      message: "Product removed from cart.",
      cart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to remove product.",
      error: error.message,
    });
  }
};

// Clear Cart
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found.",
      });
    }

    cart.items = [];

    await cart.save();

    res.status(200).json({
      message: "Cart cleared successfully.",
      cart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to clear cart.",
      error: error.message,
    });
  }
};
