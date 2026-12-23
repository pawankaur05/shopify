
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Cart from "../models/Cart.js";
import Wishlist from "../models/Wishlist.js";
import Order from "../models/Order.js";

import {
  generateChatbotResponse,
} from "../services/ChatbotService.js";

// =========================
// GENERAL HELPERS
// =========================

const normalizeText = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const formatPrice = (price, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(price);
};

const extractPrice = (value) => {
  return Number(value.replace(/,/g, ""));
};

// =========================
// PRICE FILTER
// =========================

const getPriceFilter = (message) => {
  const text = message.toLowerCase();

  const rangeMatch = text.match(
    /between\s*₹?\s*([\d,]+)\s*(?:to|and|-)\s*₹?\s*([\d,]+)/
  );

  if (rangeMatch) {
    return {
      $gte: extractPrice(rangeMatch[1]),
      $lte: extractPrice(rangeMatch[2]),
    };
  }

  const underMatch = text.match(
    /(?:under|below|less than|cheaper than)\s*₹?\s*([\d,]+)/
  );

  if (underMatch) {
    return {
      $lt: extractPrice(underMatch[1]),
    };
  }

  const aboveMatch = text.match(
    /(?:above|over|more than|greater than)\s*₹?\s*([\d,]+)/
  );

  if (aboveMatch) {
    return {
      $gt: extractPrice(aboveMatch[1]),
    };
  }

  return null;
};

// =========================
// INTENT DETECTION
// =========================

const isProductQuery = (message) => {
  return /\b(product|products|item|items|show|find|search|looking for|recommend|suggest|cheapest|expensive|price|stock|available|buy|brand|shoes|clothing|dress|shirt|bag|category|handbag|handbags|electronics)\b/i.test(
    message
  );
};

const isCartQuery = (message) => {
  return /\b(my cart|my shopping cart|cart items|items in my cart|cart total|cart value|cart summary|what's in my cart|what is in my cart|show my cart)\b/i.test(
    message
  );
};

const isWishlistQuery = (message) => {
  return /\b(my wishlist|my wish list|wishlist items|wish list items|show wishlist|show my wishlist|what's in my wishlist|what is in my wishlist)\b/i.test(
    message
  );
};

const isAddToWishlistIntent = (message) => {
  return /\b(add|save|put)\b.*\b(wishlist|wish list|favorites|favourites)\b/i.test(
    message
  );
};

const isRemoveFromWishlistIntent = (message) => {
  return /\b(remove|delete)\b.*\b(wishlist|wish list|favorites|favourites)\b/i.test(
    message
  );
};

const isAddToCartIntent = (message) => {
  return /\b(add|put|move)\b.*\b(cart|basket)\b/i.test(
    message
  );
};

const isRemoveFromCartIntent = (message) => {
  return /\b(remove|delete)\b.*\b(cart|basket)\b/i.test(
    message
  );
};

const isClearCartIntent = (message) => {
  return /\b(clear|empty|remove everything from)\b.*\b(cart|basket)\b/i.test(
    message
  );
};

const isClearWishlistIntent = (message) => {
  return /\b(clear|empty|remove everything from)\b.*\b(wishlist|wish list)\b/i.test(
    message
  );
};

const isOrderTrackingQuery = (message) => {
  return /\b(my orders|track my order|track order|order status|where is my order|my recent order|order tracking|show my orders)\b/i.test(
    message
  );
};

const isConfirmation = (message) => {
  return /^(yes|yes please|confirm|sure|do it|okay|ok)$/i.test(
    message.trim()
  );
};

// =========================
// CATEGORY SEARCH
// =========================

const findMatchingCategory = async (message) => {
  const categories = await Category.find({
    isActive: true,
  })
    .select("_id name slug")
    .lean();

  const normalizedMessage = normalizeText(message);

  return categories.find((category) => {
    const categoryName = normalizeText(category.name);
    const categorySlug = normalizeText(category.slug);

    return (
      normalizedMessage.includes(categoryName) ||
      normalizedMessage.includes(categorySlug)
    );
  });
};

// =========================
// SEARCH TERMS
// =========================

const getSearchTerms = (message) => {
  const ignoredWords = [
    "show", "me", "all", "the", "a", "an",
    "products", "product", "items", "item",
    "between", "under", "below", "above",
    "over", "than", "price", "ranging",
    "from", "to", "and", "in", "stock",
    "available", "find", "search", "for",
    "please", "cheapest", "expensive",
    "recommend", "suggest", "some", "my",
    "looking", "buy", "what", "are",
    "is", "which", "do", "you", "have",
    "₹", "category", "brand", "want",
    "give", "list", "with", "under",
  ];

  let text = message.toLowerCase();

  text = text.replace(/[\d,]+/g, " ");
  text = text.replace(/[₹?]/g, " ");

  return text
    .split(/[\s,]+/)
    .filter(
      (word) =>
        word.length > 1 &&
        !ignoredWords.includes(word)
    );
};

// =========================
// PRODUCT SEARCH QUERY
// =========================

const getProductSearchQuery = (message) => {
  const query = {
    isActive: true,
  };

  const priceFilter = getPriceFilter(message);

  if (priceFilter) {
    query.price = priceFilter;
  }

  if (/\b(in stock|available|available stock)\b/i.test(message)) {
    query.stock = {
      $gt: 0,
    };
  }

  return query;
};

// =========================
// PRODUCT RESULTS
// =========================

const formatProductResults = (products, total) => {
  if (!products.length) {
    return "Sorry! I couldn't find any matching products. Try another category, brand or price range.";
  }

  const productList = products
    .map((product, index) => {
      return `${index + 1}. ${product.name}
Price: ${formatPrice(product.price, product.currency || "INR")}
Brand: ${product.brand || "Not specified"}
Category: ${product.category?.name || "General"}
Stock: ${product.stock}
Product ID: ${product._id}`;
    })
    .join("\n\n");

  return `I found ${total} matching product(s).

Here are the first ${products.length}:

${productList}

${
  total > products.length
    ? `There are ${total - products.length} more matching products.`
    : ""
}`;
};

// =========================
// PRODUCT RECOMMENDATIONS
// =========================

const getRecommendations = async (message) => {
  const query = {
    isActive: true,
    stock: {
      $gt: 0,
    },
  };

  const priceFilter = getPriceFilter(message);

  if (priceFilter) {
    query.price = priceFilter;
  }

  const matchingCategory = await findMatchingCategory(message);

  if (matchingCategory) {
    query.category = matchingCategory._id;
  }

  const brands = await Product.distinct("brand", {
    isActive: true,
    brand: {
      $ne: "",
    },
  });

  const matchingBrand = brands.find(
    (brand) =>
      brand &&
      message.toLowerCase().includes(brand.toLowerCase())
  );

  if (matchingBrand) {
    query.brand = matchingBrand;
  }

  return Product.find(query)
    .select("name price currency brand category description stock featured image")
    .populate("category", "name")
    .sort({
      featured: -1,
      createdAt: -1,
    })
    .limit(10)
    .lean();
};

const formatRecommendations = (products) => {
  if (!products.length) {
    return "I couldn't find suitable products matching your requirements. Try increasing your budget or changing your category.";
  }

  const recommendations = products
    .map((product, index) => {
      return `${index + 1}. ${product.name}
Price: ${formatPrice(product.price, product.currency || "INR")}
Brand: ${product.brand || "Not specified"}
Category: ${product.category?.name || "General"}
Stock: ${product.stock}
Product ID: ${product._id}`;
    })
    .join("\n\n");

  return `Here are some products I recommend! 😊

${recommendations}

Would you like to add one to your cart or wishlist?`;
};

// =========================
// CART RESPONSE
// =========================

const getCartResponse = async (userId) => {
  const cart = await Cart.findOne({
    user: userId,
  }).populate({
    path: "items.product",
    select: "name price currency stock isActive",
  });

  if (!cart || cart.items.length === 0) {
    return "Your shopping cart is currently empty. 😊";
  }

  const currencyTotals = {};
  const cartItems = [];

  cart.items.forEach((item) => {
    const product = item.product;

    if (!product || !product.isActive) {
      return;
    }

    const currency = product.currency || "INR";
    const itemTotal = product.price * item.quantity;

    currencyTotals[currency] =
      (currencyTotals[currency] || 0) + itemTotal;

    cartItems.push(`${cartItems.length + 1}. ${product.name}
Quantity: ${item.quantity}
Subtotal: ${formatPrice(itemTotal, currency)}`);
  });

  if (!cartItems.length) {
    return "Your cart has no currently available products.";
  }

  const totals = Object.entries(currencyTotals)
    .map(([currency, total]) => formatPrice(total, currency))
    .join("\n");

  return `Here are the products in your cart:

${cartItems.join("\n\n")}

Cart total by currency:
${totals}

This total does not include shipping or checkout charges.`;
};

// =========================
// WISHLIST RESPONSE
// =========================

const getWishlistResponse = async (userId) => {
  const wishlist = await Wishlist.findOne({
    user: userId,
  }).populate({
    path: "products",
    select: "name price currency brand isActive",
  });

  if (!wishlist || wishlist.products.length === 0) {
    return "Your wishlist is currently empty. ❤️";
  }

  const products = wishlist.products
    .filter((product) => product && product.isActive)
    .map((product, index) => {
      return `${index + 1}. ${product.name}
Price: ${formatPrice(product.price, product.currency || "INR")}
Brand: ${product.brand || "Not specified"}
Product ID: ${product._id}`;
    });

  if (!products.length) {
    return "Your wishlist has no currently available products.";
  }

  return `Here are the products in your wishlist:

${products.join("\n\n")}

You have ${products.length} wishlist product(s).`;
};

// =========================
// PRODUCT MATCHING FOR ACTIONS
// =========================

const getRequestedQuantity = (message) => {
  const match = message.match(/\b(\d+)\b/);

  if (!match) {
    return 1;
  }

  const quantity = Number(match[1]);

  return quantity > 0 && quantity <= 20 ? quantity : 1;
};

const findProductsByChatMessage = async (message) => {
  const ignoredWords = [
    "add", "put", "move", "remove", "delete",
    "from", "to", "my", "the", "a", "an",
    "cart", "basket", "wishlist", "wish", "list",
    "product", "products", "item", "items",
    "please", "in", "on", "me", "want",
    "quantity", "of", "add", "save",
    "favorite", "favourites", "favorites",
  ];

  const terms = normalizeText(message)
    .replace(/\b\d+\b/g, " ")
    .split(" ")
    .filter(
      (word) =>
        word.length > 1 &&
        !ignoredWords.includes(word)
    );

  if (!terms.length) {
    return [];
  }

  const query = {
    isActive: true,
    $and: terms.map((term) => ({
      $or: [
        { name: { $regex: escapeRegex(term), $options: "i" } },
        { brand: { $regex: escapeRegex(term), $options: "i" } },
        { description: { $regex: escapeRegex(term), $options: "i" } },
      ],
    })),
  };

  return Product.find(query)
    .select("name price currency brand stock image")
    .limit(10)
    .lean();
};

// =========================
// PRODUCT SELECTION FROM HISTORY
// =========================

const getSelectedProductFromHistory = async (message, history) => {
  const selectionMatch = message.match(
    /\b(first|1st|second|2nd|third|3rd|fourth|4th|fifth|5th|last)\b/i
  );

  if (!selectionMatch) {
    return null;
  }

  const previousAssistantMessage = [...history]
    .reverse()
    .find(
      (item) =>
        item.role === "assistant" &&
        item.text.includes("Product ID:")
    );

  if (!previousAssistantMessage) {
    return null;
  }

  const ids = [
    ...previousAssistantMessage.text.matchAll(
      /Product ID:\s*([a-f0-9]{24})/gi
    ),
  ].map((match) => match[1]);

  if (!ids.length) {
    return null;
  }

  const selection = selectionMatch[1].toLowerCase();

  const indexMap = {
    first: 0,
    "1st": 0,
    second: 1,
    "2nd": 1,
    third: 2,
    "3rd": 2,
    fourth: 3,
    "4th": 3,
    fifth: 4,
    "5th": 4,
    last: ids.length - 1,
  };

  const index = indexMap[selection];

  if (index === undefined || !ids[index]) {
    return null;
  }

  return Product.findOne({
    _id: ids[index],
    isActive: true,
  });
};

// =========================
// ADD PRODUCT TO CART
// =========================

const addProductToUserCart = async (
  userId,
  productId,
  quantity = 1
) => {
  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  });

  if (!product) {
    return "Sorry, this product is no longer available.";
  }

  if (product.stock < quantity) {
    return `Sorry, only ${product.stock} unit(s) of ${product.name} are available.`;
  }

  let cart = await Cart.findOne({
    user: userId,
  });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [],
    });
  }

  const existingItem = cart.items.find(
    (item) =>
      item.product.toString() === productId.toString() &&
      !item.selectedSize &&
      !item.selectedColor
  );

  const newQuantity = existingItem
    ? existingItem.quantity + quantity
    : quantity;

  if (newQuantity > product.stock) {
    return `You already have this product in your cart. Only ${product.stock} unit(s) are available in total.`;
  }

  if (existingItem) {
    existingItem.quantity = newQuantity;
  } else {
    cart.items.push({
      product: productId,
      quantity,
      selectedSize: "",
      selectedColor: "",
    });
  }

  await cart.save();

  return `${product.name} has been added to your cart successfully! 🛒`;
};

// =========================
// ADD PRODUCT TO WISHLIST
// =========================

const addProductToUserWishlist = async (userId, productId) => {
  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  });

  if (!product) {
    return "This product is currently unavailable.";
  }

  let wishlist = await Wishlist.findOne({
    user: userId,
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: userId,
      products: [],
    });
  }

  const exists = wishlist.products.some(
    (id) => id.toString() === productId.toString()
  );

  if (exists) {
    return `${product.name} is already in your wishlist. ❤️`;
  }

  wishlist.products.push(productId);

  await wishlist.save();

  return `${product.name} has been added to your wishlist successfully! ❤️`;
};

// =========================
// REMOVE PRODUCT FROM CART
// =========================

const removeProductFromUserCart = async (message, userId) => {
  const selectedProduct = await getSelectedProductFromHistory(
    message,
    message.history || []
  );

  const products = selectedProduct
    ? [selectedProduct]
    : await findProductsByChatMessage(message);

  if (!products.length) {
    return "I couldn't find the product you want to remove. Please mention its name.";
  }

  if (products.length > 1) {
    return "I found multiple matching products. Please mention the exact product name.";
  }

  const cart = await Cart.findOne({
    user: userId,
  });

  if (!cart) {
    return "Your cart is currently empty.";
  }

  const productId = products[0]._id.toString();

  const item = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (!item) {
    return "That product is not currently in your cart.";
  }

  item.deleteOne();

  await cart.save();

  return `${products[0].name} has been removed from your cart. 🛒`;
};

// =========================
// REMOVE PRODUCT FROM WISHLIST
// =========================

const removeProductFromUserWishlist = async (message, userId) => {
  const products = await findProductsByChatMessage(message);

  if (!products.length) {
    return "I couldn't find the product you want to remove. Please mention its name.";
  }

  if (products.length > 1) {
    return "I found multiple matching products. Please mention the exact product name.";
  }

  const wishlist = await Wishlist.findOne({
    user: userId,
  });

  if (!wishlist) {
    return "Your wishlist is currently empty.";
  }

  const productId = products[0]._id.toString();

  const exists = wishlist.products.some(
    (id) => id.toString() === productId
  );

  if (!exists) {
    return "This product is not currently in your wishlist.";
  }

  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId
  );

  await wishlist.save();

  return `${products[0].name} has been removed from your wishlist. ❤️`;
};

// =========================
// CLEAR CART
// =========================

const clearUserCart = async (userId) => {
  const cart = await Cart.findOne({
    user: userId,
  });

  if (!cart || cart.items.length === 0) {
    return "Your cart is already empty.";
  }

  cart.items = [];

  await cart.save();

  return "Your cart has been cleared successfully. 🛒";
};

// =========================
// CLEAR WISHLIST
// =========================

const clearUserWishlist = async (userId) => {
  const wishlist = await Wishlist.findOne({
    user: userId,
  });

  if (!wishlist || wishlist.products.length === 0) {
    return "Your wishlist is already empty.";
  }

  wishlist.products = [];

  await wishlist.save();

  return "Your wishlist has been cleared successfully. ❤️";
};

// =========================
// ORDER TRACKING
// =========================

const getOrderTrackingResponse = async (userId) => {
  const orders = await Order.find({
    user: userId,
  })
    .sort({
      createdAt: -1,
    })
    .limit(5)
    .lean();

  if (!orders.length) {
    return "I couldn't find any orders in your account.";
  }

  return `Here are your recent orders:

${orders
  .map(
    (order, index) => `${index + 1}. Order ID: ${order._id}
Status: ${order.orderStatus || "Processing"}
Payment: ${order.paymentStatus || "Not specified"}
Total: ${formatPrice(order.totalAmount || 0, order.currency || "INR")}
Placed: ${new Date(order.createdAt).toLocaleDateString("en-IN")}`
  )
  .join("\n\n")}`;
};

// =========================
// PAYMENT AND STORE FAQS
// =========================

const getStoreFAQResponse = (message) => {
  const text = message.toLowerCase();

  if (
    /\b(payment methods|how can i pay|payment options|pay online|razorpay)\b/i.test(text)
  ) {
    return "You can use the payment methods available during checkout. Shopify integrates Razorpay for online payments. Please check your checkout page for the currently enabled options.";
  }

  if (
    /\b(shipping charge|delivery charge|shipping fee|delivery fee)\b/i.test(text)
  ) {
    return "Shipping charges are calculated during checkout. Please check your order summary for the exact delivery fee.";
  }

  if (
    /\b(free delivery|free shipping)\b/i.test(text)
  ) {
    return "Please check the shipping information shown at checkout to see whether your order qualifies for free delivery.";
  }

  if (
    /\b(delivery time|when will.*arrive|how long.*delivery|expected delivery)\b/i.test(text)
  ) {
    return "Your estimated delivery information may be available in your order details. Please check your account's order tracking section. I don't have a verified delivery-time estimate.";
  }

  if (
    /\b(return policy|refund policy|return product|refund product)\b/i.test(text)
  ) {
    return "Please contact Shopify customer support for return and refund policy details. I don't have a verified return or refund policy configured yet.";
  }

  if (
    /\b(cancel order|cancel my order)\b/i.test(text)
  ) {
    return "Please check your order details or contact customer support for order cancellation assistance.";
  }

  return null;
};

// =========================
// MAIN CHATBOT CONTROLLER
// =========================

export const handleChatbotMessage = async (req, res) => {
  try {
    const {
      message,
      history = [],
    } = req.body;

    if (
      !message ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message.",
      });
    }

    if (
      !Array.isArray(history) ||
      history.length > 10 ||
      history.some(
        (item) =>
          !["user", "assistant"].includes(item.role) ||
          typeof item.text !== "string"
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation history.",
      });
    }

    const cleanMessage = message.trim();

    // CONFIRM CLEAR ACTIONS

    const lastAssistantMessage = [...history]
      .reverse()
      .find((item) => item.role === "assistant");

    if (
      isConfirmation(cleanMessage) &&
      lastAssistantMessage?.text.includes(
        "Are you sure you want to clear your entire cart?"
      )
    ) {
      if (!req.user) {
        return res.status(200).json({
          success: true,
          reply: "Please log in to manage your cart.",
        });
      }

      return res.status(200).json({
        success: true,
        reply: await clearUserCart(req.user._id),
      });
    }

    if (
      isConfirmation(cleanMessage) &&
      lastAssistantMessage?.text.includes(
        "Are you sure you want to clear your entire wishlist?"
      )
    ) {
      if (!req.user) {
        return res.status(200).json({
          success: true,
          reply: "Please log in to manage your wishlist.",
        });
      }

      return res.status(200).json({
        success: true,
        reply: await clearUserWishlist(req.user._id),
      });
    }

    // ACTION AUTHENTICATION

    const actionIntent =
      isAddToCartIntent(cleanMessage) ||
      isAddToWishlistIntent(cleanMessage) ||
      isRemoveFromCartIntent(cleanMessage) ||
      isRemoveFromWishlistIntent(cleanMessage) ||
      isClearCartIntent(cleanMessage) ||
      isClearWishlistIntent(cleanMessage);

    if (actionIntent && !req.user) {
      return res.status(200).json({
        success: true,
        reply: "Please log in to your account before changing your cart or wishlist. 😊",
      });
    }

    // ADD TO WISHLIST

    if (isAddToWishlistIntent(cleanMessage)) {
      const selectedProduct = await getSelectedProductFromHistory(
        cleanMessage,
        history
      );

      if (selectedProduct) {
        return res.status(200).json({
          success: true,
          reply: await addProductToUserWishlist(
            req.user._id,
            selectedProduct._id
          ),
        });
      }

      const products = await findProductsByChatMessage(cleanMessage);

      if (products.length === 1) {
        return res.status(200).json({
          success: true,
          reply: await addProductToUserWishlist(
            req.user._id,
            products[0]._id
          ),
        });
      }

      return res.status(200).json({
        success: true,
        reply: "Please mention the exact product name you want to add to your wishlist.",
      });
    }

    // REMOVE FROM WISHLIST

    if (isRemoveFromWishlistIntent(cleanMessage)) {
      return res.status(200).json({
        success: true,
        reply: await removeProductFromUserWishlist(
          cleanMessage,
          req.user._id
        ),
      });
    }

    // ADD TO CART

    if (isAddToCartIntent(cleanMessage)) {
      const selectedProduct = await getSelectedProductFromHistory(
        cleanMessage,
        history
      );

      if (selectedProduct) {
        const quantity = getRequestedQuantity(cleanMessage);

        return res.status(200).json({
          success: true,
          reply: await addProductToUserCart(
            req.user._id,
            selectedProduct._id,
            quantity
          ),
        });
      }

      const products = await findProductsByChatMessage(cleanMessage);

      if (!products.length) {
        return res.status(200).json({
          success: true,
          reply: "I couldn't find that product. Please mention its exact name or brand.",
        });
      }

      if (products.length > 1) {
        const options = products.map(
          (product, index) => `${index + 1}. ${product.name}
Price: ${formatPrice(product.price, product.currency || "INR")}
Product ID: ${product._id}`
        );

        return res.status(200).json({
          success: true,
          reply: `I found multiple matching products. Which one would you like to add?\n\n${options.join("\n\n")}`,
        });
      }

      return res.status(200).json({
        success: true,
        reply: await addProductToUserCart(
          req.user._id,
          products[0]._id,
          getRequestedQuantity(cleanMessage)
        ),
      });
    }

    // REMOVE FROM CART

    if (isRemoveFromCartIntent(cleanMessage)) {
      return res.status(200).json({
        success: true,
        reply: await removeProductFromUserCart(
          cleanMessage,
          req.user._id
        ),
      });
    }

    // CLEAR CART - ASK FOR CONFIRMATION

    if (isClearCartIntent(cleanMessage)) {
      return res.status(200).json({
        success: true,
        reply: "Are you sure you want to clear your entire cart? Reply YES to confirm.",
      });
    }

    // CLEAR WISHLIST - ASK FOR CONFIRMATION

    if (isClearWishlistIntent(cleanMessage)) {
      return res.status(200).json({
        success: true,
        reply: "Are you sure you want to clear your entire wishlist? Reply YES to confirm.",
      });
    }

    // VIEW CART

    if (isCartQuery(cleanMessage)) {
      if (!req.user) {
        return res.status(200).json({
          success: true,
          reply: "Please log in to view your personal shopping cart. 😊",
        });
      }

      return res.status(200).json({
        success: true,
        reply: await getCartResponse(req.user._id),
      });
    }

    // VIEW WISHLIST

    if (isWishlistQuery(cleanMessage)) {
      if (!req.user) {
        return res.status(200).json({
          success: true,
          reply: "Please log in to view your personal wishlist. ❤️",
        });
      }

      return res.status(200).json({
        success: true,
        reply: await getWishlistResponse(req.user._id),
      });
    }

    // ORDER TRACKING

    if (isOrderTrackingQuery(cleanMessage)) {
      if (!req.user) {
        return res.status(200).json({
          success: true,
          reply: "Please log in to your account to track your orders.",
        });
      }

      return res.status(200).json({
        success: true,
        reply: await getOrderTrackingResponse(req.user._id),
      });
    }

    // STORE FAQ

    const faqReply = getStoreFAQResponse(cleanMessage);

    if (faqReply) {
      return res.status(200).json({
        success: true,
        reply: faqReply,
      });
    }

    // PRODUCT SEARCH AND RECOMMENDATIONS

    if (isProductQuery(cleanMessage)) {
      const recommendationIntent =
        /\b(recommend|recommendation|suggest|suggestion|gift|popular|best for me)\b/i.test(
          cleanMessage
        );

      if (recommendationIntent) {
        const recommendedProducts =
          await getRecommendations(cleanMessage);

        return res.status(200).json({
          success: true,
          reply: formatRecommendations(recommendedProducts),
          products: recommendedProducts,
        });
      }

      const query = getProductSearchQuery(cleanMessage);

      const matchingCategory = await findMatchingCategory(
        cleanMessage
      );

      if (matchingCategory) {
        query.category = matchingCategory._id;
      }

      const searchTerms = getSearchTerms(cleanMessage);

      if (searchTerms.length) {
        query.$and = searchTerms.map((term) => ({
          $or: [
            { name: { $regex: escapeRegex(term), $options: "i" } },
            { brand: { $regex: escapeRegex(term), $options: "i" } },
            { description: { $regex: escapeRegex(term), $options: "i" } },
          ],
        }));
      }

      let sort = {
        createdAt: -1,
      };

      if (/cheapest|lowest price|low to high/i.test(cleanMessage)) {
        sort = {
          price: 1,
        };
      }

      if (/most expensive|highest price|high to low/i.test(cleanMessage)) {
        sort = {
          price: -1,
        };
      }

      const total = await Product.countDocuments(query);

      const products = await Product.find(query)
        .select("name price currency brand category description stock image")
        .populate("category", "name")
        .sort(sort)
        .limit(20)
        .lean();

      return res.status(200).json({
        success: true,
        reply: formatProductResults(products, total),
        total,
        products,
      });
    }

    // GEMINI GENERAL SHOPPING QUESTIONS

    const products = await Product.find({
      isActive: true,
    })
      .select("name price currency brand category description stock")
      .populate("category", "name")
      .limit(20)
      .lean();

    const reply = await generateChatbotResponse({
      message: cleanMessage,
      history,
      products,
    });

    return res.status(200).json({
      success: true,
      reply,
    });
  } catch (error) {
    console.error("Chatbot Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process your message. Please try again.",
    });
  }
};
