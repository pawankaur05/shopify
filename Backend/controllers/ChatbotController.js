import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Cart from "../models/Cart.js";
import Wishlist from "../models/Wishlist.js";
import Order from "../models/Order.js";

import { generateChatbotResponse } from "../services/ChatbotService.js";

// -----------------------------------------------------------------------------
// GENERAL HELPERS
// -----------------------------------------------------------------------------

const normalizeText = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/[₹$€£]/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const formatPrice = (price, currency = "INR") => {
  const amount = Number(price || 0);

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
};

const sendReply = (res, reply, extra = {}) =>
  res.status(200).json({
    success: true,
    reply,
    ...extra,
  });

const isLoggedIn = (req) => Boolean(req.user?._id);

const loginRequiredReply =
  "Please log in to your account first. You can then manage your cart, wishlist and orders. 😊";

const getPriceFilter = (message) => {
  const text = String(message).toLowerCase().replace(/,/g, "");

  const range = text.match(
    /(?:between\s*)?(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(?:to|and|-)\s*(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)/i
  );

  if (range) {
    const first = Number(range[1]);
    const second = Number(range[2]);

    return {
      $gte: Math.min(first, second),
      $lte: Math.max(first, second),
    };
  }

  const under = text.match(
    /(?:under|below|less than|cheaper than|upto|up to)\s*(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)/i
  );

  if (under) return { $lte: Number(under[1]) };

  const above = text.match(
    /(?:above|over|more than|greater than|starting from|at least)\s*(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)/i
  );

  if (above) return { $gte: Number(above[1]) };

  return null;
};

const getRequestedQuantity = (message) => {
  const match = String(message).match(
    /\b(?:quantity|qty|add|buy|get)?\s*(\d+)\s*(?:pieces?|items?|units?)?\b/i
  );

  if (!match) return 1;

  const quantity = Number(match[1]);

  return Number.isInteger(quantity) && quantity > 0
    ? Math.min(quantity, 20)
    : 1;
};

const isConfirmation = (message) =>
  /^(yes|yes please|confirm|confirmed|sure|do it|okay|ok|proceed)$/i.test(
    String(message).trim()
  );

const getLastAssistantMessage = (history = []) =>
  [...history].reverse().find((item) => item.role === "assistant")?.text || "";

// -----------------------------------------------------------------------------
// INTENT DETECTION
// -----------------------------------------------------------------------------

const isAddToWishlistIntent = (message) =>
  /\b(add|save|put|move)\b.*\b(wishlist|wish list|favorites|favourites)\b/i.test(message);

const isRemoveFromWishlistIntent = (message) =>
  /\b(remove|delete|take)\b.*\b(wishlist|wish list|favorites|favourites)\b/i.test(message);

const isClearWishlistIntent = (message) =>
  /\b(clear|empty|remove everything from)\b.*\b(wishlist|wish list)\b/i.test(message);

const isWishlistQuery = (message) =>
  /\b(my wishlist|my wish list|wishlist items|wish list items|show wishlist|show my wishlist|what(?:'s| is) in my wishlist)\b/i.test(message);

const isAddToCartIntent = (message) =>
  /\b(add|put|move)\b.*\b(cart|basket)\b/i.test(message);

const isRemoveFromCartIntent = (message) =>
  /\b(remove|delete|take)\b.*\b(cart|basket)\b/i.test(message);

const isClearCartIntent = (message) =>
  /\b(clear|empty|remove everything from)\b.*\b(cart|basket)\b/i.test(message);

const isCartQuery = (message) =>
  /\b(my cart|my shopping cart|cart items|items in my cart|cart total|cart value|cart summary|what(?:'s| is) in my cart|show my cart)\b/i.test(message);

const isOrderTrackingQuery = (message) =>
  /\b(my orders|track my order|track order|order status|where is my order|my recent order|order tracking|show my orders|my purchase history)\b/i.test(message);

const isCategoryQuery = (message) =>
  /\b(categories|category list|all categories|browse categories|what categories|which categories)\b/i.test(message);

const isRecommendationIntent = (message) =>
  /\b(recommend|recommendation|suggest|suggestion|gift|popular|best|top rated|best seller|bestseller|for me)\b/i.test(message);

const isProductQuery = (message) =>
  /\b(product|products|item|items|show|find|search|looking for|recommend|suggest|cheapest|expensive|price|cost|stock|available|buy|brand|shoes|clothing|dress|shirt|bag|category|handbag|handbags|electronics|men|women|kids|unisex)\b/i.test(message);

const isGreeting = (message) =>
  /^(hi|hello|hey|good morning|good afternoon|good evening|namaste|hii+)[!. ]*$/i.test(message);

const isThanks = (message) =>
  /^(thanks|thank you|thx|thankyou|great thanks)[!. ]*$/i.test(message);

// -----------------------------------------------------------------------------
// DATABASE DISCOVERY
// -----------------------------------------------------------------------------

const getActiveCategories = async () =>
  Category.find({ isActive: true })
    .select("_id name slug description image")
    .sort({ name: 1 })
    .lean();

const findMatchingCategory = async (message, categories = null) => {
  const availableCategories = categories || (await getActiveCategories());
  const text = normalizeText(message);

  return (
    availableCategories
      .filter((category) => {
        const name = normalizeText(category.name);
        const slug = normalizeText(category.slug);

        return (
          (name && (` ${text} `).includes(` ${name} `)) ||
          (slug && (` ${text} `).includes(` ${slug} `))
        );
      })
      .sort(
        (a, b) =>
          normalizeText(b.name).length - normalizeText(a.name).length
      )[0] || null
  );
};

const findMatchingBrand = async (message) => {
  const brands = await Product.distinct("brand", {
    isActive: true,
    brand: { $nin: ["", null] },
  });

  const text = normalizeText(message);

  return (
    brands
      .filter((brand) => brand && text.includes(normalizeText(brand)))
      .sort((a, b) => String(b).length - String(a).length)[0] || null
  );
};

const getGenderFilter = (message) => {
  const text = normalizeText(message);

  if (/\b(for men|mens|men|male)\b/.test(text)) return "Men";
  if (/\b(for women|womens|women|female|ladies)\b/.test(text)) return "Women";
  if (/\b(for kids|kids|children|child)\b/.test(text)) return "Kids";
  if (/\b(unisex)\b/.test(text)) return "Unisex";

  return null;
};

// -----------------------------------------------------------------------------
// PRODUCT SEARCH
// -----------------------------------------------------------------------------

const SEARCH_STOP_WORDS = new Set([
  "show", "me", "all", "the", "a", "an", "some", "any",
  "products", "product", "items", "item", "between", "under",
  "below", "above", "over", "than", "price", "cost", "ranging",
  "from", "to", "and", "in", "on", "with", "stock", "available",
  "find", "search", "for", "please", "cheapest", "expensive",
  "recommend", "recommendation", "suggest", "suggestion", "my",
  "looking", "buy", "what", "are", "is", "which", "do", "you",
  "have", "category", "categories", "brand", "want", "give",
  "list", "can", "i", "your", "store", "shop", "men", "women",
  "male", "female", "kids", "children", "unisex", "rs", "rupees",
  "upto", "best", "top", "rated", "seller", "sellers",
]);

const getSearchTerms = (
  message,
  matchingCategory = null,
  matchingBrand = null
) => {
  let text = normalizeText(message);

  text = text.replace(/\b\d+(?:\.\d+)?\b/g, " ");

  if (matchingCategory) {
    text = text.replace(
      new RegExp(escapeRegex(normalizeText(matchingCategory.name)), "g"),
      " "
    );

    text = text.replace(
      new RegExp(escapeRegex(normalizeText(matchingCategory.slug)), "g"),
      " "
    );
  }

  if (matchingBrand) {
    text = text.replace(
      new RegExp(escapeRegex(normalizeText(matchingBrand)), "g"),
      " "
    );
  }

  return text
    .split(/\s+/)
    .filter(
      (word) =>
        word.length > 1 && !SEARCH_STOP_WORDS.has(word)
    );
};
// -----------------------------------------------------------------------------
// PRODUCT QUERY BUILDER
// -----------------------------------------------------------------------------

const buildProductQuery = async (message) => {
  const query = {
    isActive: true,
  };

  const categories = await getActiveCategories();

  const matchingCategory = await findMatchingCategory(
    message,
    categories
  );

  const matchingBrand = await findMatchingBrand(message);

  const gender = getGenderFilter(message);

  const priceFilter = getPriceFilter(message);

  const searchTerms = getSearchTerms(
    message,
    matchingCategory,
    matchingBrand
  );

  // Category filter
  if (matchingCategory) {
    query.category = matchingCategory._id;
  }

  // Brand filter
  if (matchingBrand) {
    query.brand = {
      $regex: `^${escapeRegex(matchingBrand)}$`,
      $options: "i",
    };
  }

  // Gender filter
  if (gender) {
    query.gender = {
      $regex: `^${escapeRegex(gender)}$`,
      $options: "i",
    };
  }

  // Price filter
  if (priceFilter) {
    query.price = priceFilter;
  }

  // Search across multiple product fields.
  // OR matching allows a product to match any relevant search word.
  if (searchTerms.length > 0) {
    query.$or = searchTerms.map((term) => ({
      $or: [
        {
          name: {
            $regex: escapeRegex(term),
            $options: "i",
          },
        },
        {
          description: {
            $regex: escapeRegex(term),
            $options: "i",
          },
        },
        {
          brand: {
            $regex: escapeRegex(term),
            $options: "i",
          },
        },
      ],
    }));
  }

  return {
    query,
    matchingCategory,
    matchingBrand,
    gender,
    priceFilter,
    searchTerms,
  };
};

// -----------------------------------------------------------------------------
// FETCH PRODUCTS
// -----------------------------------------------------------------------------

const fetchProducts = async (
  message,
  options = {}
) => {
  const {
    limit = 10,
    sort = null,
    inStock = false,
  } = options;

  const searchData = await buildProductQuery(message);

  const query = {
    ...searchData.query,
  };

  if (inStock) {
    query.stock = {
      $gt: 0,
    };
  }

  let productQuery = Product.find(query)
    .populate("category", "name slug")
    .limit(limit);

  if (sort) {
    productQuery = productQuery.sort(sort);
  }

  const products = await productQuery.lean();

  return {
    products,
    ...searchData,
  };
};

// -----------------------------------------------------------------------------
// PRODUCT RESPONSE FORMATTER
// -----------------------------------------------------------------------------

const formatProduct = (product) => ({
  id: product._id,
  name: product.name,
  price: product.price,
  originalPrice: product.originalPrice || null,
  currency: product.currency || "INR",
  image: product.image || product.images?.[0] || "",
  category: product.category?.name || "General",
  brand: product.brand || "",
  stock: product.stock ?? 0,
  sizes: product.sizes || [],
  colors: product.colors || [],
  slug: product.slug || "",
});

const createProductListReply = (products, heading = "Here are the products I found") => {
  if (!products.length) {
    return "I couldn't find matching products. Try another product name, category, brand or price range. 😊";
  }

  const formattedProducts = products.map(formatProduct);

  let reply = `${heading}:\n\n`;

  formattedProducts.forEach((product, index) => {
    reply += `${index + 1}. ${product.name}\n`;
    reply += `   Price: ${formatPrice(product.price, product.currency)}\n`;

    if (product.originalPrice) {
      reply += `   Original price: ${formatPrice(
        product.originalPrice,
        product.currency
      )}\n`;
    }

    reply += `   Category: ${product.category}\n`;

    if (product.brand) {
      reply += `   Brand: ${product.brand}\n`;
    }

    reply += product.stock > 0
      ? `   Availability: In stock\n`
      : `   Availability: Out of stock\n`;

    reply += "\n";
  });

  reply += "Would you like more details about any of these products?";

  return reply;
};

// -----------------------------------------------------------------------------
// PRODUCT SEARCH HANDLER
// -----------------------------------------------------------------------------

const handleProductSearch = async (message, res) => {
  const { products, priceFilter, matchingCategory, matchingBrand, gender } =
    await fetchProducts(message, {
      limit: 10,
      inStock: false,
    });

  if (!products.length) {
    let reply = "I couldn't find products matching your request.";

    if (matchingCategory) {
      reply += ` I searched in ${matchingCategory.name}.`;
    }

    if (priceFilter) {
      reply += " You can try increasing your budget.";
    }

    reply += " Would you like me to suggest similar products?";

    return sendReply(res, reply, {
      products: [],
    });
  }

  let heading = "Here are the products matching your search";

  if (matchingCategory) {
    heading = `Products in ${matchingCategory.name}`;
  }

  if (gender) {
    heading += ` for ${gender}`;
  }

  if (matchingBrand) {
    heading += ` from ${matchingBrand}`;
  }

  if (priceFilter) {
    heading += " within your budget";
  }

  return sendReply(
    res,
    createProductListReply(products, heading),
    {
      products: products.map(formatProduct),
    }
  );
};

// -----------------------------------------------------------------------------
// RECOMMENDATION HANDLER
// -----------------------------------------------------------------------------

const handleRecommendations = async (message, res) => {
  const text = normalizeText(message);

  let sort = {
    createdAt: -1,
  };

  let heading = "Here are some recommended products";

  if (
    text.includes("cheapest") ||
    text.includes("lowest price") ||
    text.includes("budget")
  ) {
    sort = {
      price: 1,
    };

    heading = "Here are some affordable products";
  } else if (
    text.includes("expensive") ||
    text.includes("highest price")
  ) {
    sort = {
      price: -1,
    };

    heading = "Here are some premium products";
  } else if (
    text.includes("new") ||
    text.includes("latest")
  ) {
    sort = {
      createdAt: -1,
    };

    heading = "Here are our latest products";
  }

  const { products } = await fetchProducts(message, {
    limit: 10,
    sort,
    inStock: true,
  });

  if (!products.length) {
    return sendReply(
      res,
      "I couldn't find matching recommendations right now. Would you like to explore all available products?"
    );
  }

  return sendReply(
    res,
    createProductListReply(products, heading),
    {
      products: products.map(formatProduct),
    }
  );
};

// -----------------------------------------------------------------------------
// CATEGORY HANDLER
// -----------------------------------------------------------------------------

const handleCategoryQuery = async (res) => {
  const categories = await Category.find({
    isActive: true,
  })
    .select("name description image slug")
    .sort({
      name: 1,
    })
    .lean();

  if (!categories.length) {
    return sendReply(
      res,
      "There are currently no categories available."
    );
  }

  let reply = "Here are the categories available in our store:\n\n";

  categories.forEach((category, index) => {
    reply += `${index + 1}. ${category.name}\n`;

    if (category.description) {
      reply += `   ${category.description}\n`;
    }

    reply += "\n";
  });

  reply += "Which category would you like to explore?";

  return sendReply(res, reply, {
    categories,
  });
};

// -----------------------------------------------------------------------------
// PRICE RANGE HANDLER
// -----------------------------------------------------------------------------

const handleBudgetQuery = async (message, res) => {
  const priceFilter = getPriceFilter(message);

  if (!priceFilter) {
    return null;
  }

  const { products } = await fetchProducts(message, {
    limit: 15,
    sort: {
      price: 1,
    },
    inStock: true,
  });

  if (!products.length) {
    return sendReply(
      res,
      "Sorry, I couldn't find available products in that price range. Try increasing your budget or exploring another category.",
      {
        products: [],
      }
    );
  }

  return sendReply(
    res,
    createProductListReply(
      products,
      "Here are the available products within your budget"
    ),
    {
      products: products.map(formatProduct),
    }
  );
};

// -----------------------------------------------------------------------------
// PRODUCT DETAILS HANDLER
// -----------------------------------------------------------------------------

const handleProductDetails = async (message, res) => {
  const text = normalizeText(message);

  const terms = getSearchTerms(message);

  if (!terms.length) {
    return null;
  }

  const conditions = terms.map((term) => ({
    $or: [
      {
        name: {
          $regex: escapeRegex(term),
          $options: "i",
        },
      },
      {
        brand: {
          $regex: escapeRegex(term),
          $options: "i",
        },
      },
    ],
  }));

  const products = await Product.find({
    isActive: true,
    $or: conditions,
  })
    .populate("category", "name")
    .limit(5)
    .lean();

  if (!products.length) {
    return null;
  }

  const product = products[0];

  let reply = `Here are the details for ${product.name}:\n\n`;

  reply += `Price: ${formatPrice(
    product.price,
    product.currency || "INR"
  )}\n`;

  if (product.originalPrice) {
    reply += `Original price: ${formatPrice(
      product.originalPrice,
      product.currency || "INR"
    )}\n`;
  }

  reply += `Category: ${product.category?.name || "General"}\n`;
  reply += `Brand: ${product.brand || "Not specified"}\n`;
  reply += `Availability: ${
    product.stock > 0 ? "In stock" : "Out of stock"
  }\n`;

  if (product.description) {
    reply += `\nDescription: ${product.description}\n`;
  }

  if (product.sizes?.length) {
    reply += `Available sizes: ${product.sizes.join(", ")}\n`;
  }

  if (product.colors?.length) {
    reply += `Available colours: ${product.colors.join(", ")}\n`;
  }

  return sendReply(res, reply, {
    products: [formatProduct(product)],
  });
};

// -----------------------------------------------------------------------------
// STOCK CHECK HANDLER
// -----------------------------------------------------------------------------

const handleStockQuery = async (message, res) => {
  const { products } = await fetchProducts(message, {
    limit: 10,
    inStock: true,
  });

  if (!products.length) {
    return sendReply(
      res,
      "I couldn't find any matching products currently in stock."
    );
  }

  return sendReply(
    res,
    createProductListReply(
      products,
      "These matching products are currently available"
    ),
    {
      products: products.map(formatProduct),
    }
  );
};
// -----------------------------------------------------------------------------
// FIND PRODUCTS FOR CART AND WISHLIST ACTIONS
// -----------------------------------------------------------------------------

const findProductsByChatMessage = async (message) => {
  const { products } = await fetchProducts(message, {
    limit: 5,
    inStock: false,
  });

  return products;
};

// -----------------------------------------------------------------------------
// FIND PRODUCT SELECTED IN PREVIOUS CHAT MESSAGE
// -----------------------------------------------------------------------------

const getSelectedProductFromHistory = async (message, history = []) => {
  const text = normalizeText(message);

  const numberMatch = text.match(
    /^(?:add|put|save)?\s*(?:product|item)?\s*(\d+)\s*(?:to|in|into)?\s*(?:my)?\s*(?:cart|wishlist)?$/i
  );

  if (!numberMatch) return null;

  const selectedNumber = Number(numberMatch[1]);

  const previousAssistantMessage = getLastAssistantMessage(history);

  if (!previousAssistantMessage) return null;

  const productIdMatch = previousAssistantMessage.match(
    new RegExp(`Product ID:\\s*([a-f\\d]{24})`, "i")
  );

  if (productIdMatch) {
    return Product.findById(productIdMatch[1]);
  }

  return null;
};

// -----------------------------------------------------------------------------
// ADD PRODUCT TO CART
// -----------------------------------------------------------------------------

const addProductToUserCart = async (userId, productId, quantity = 1) => {
  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  });

  if (!product) {
    return "Sorry, this product is no longer available.";
  }

  if (product.stock <= 0) {
    return `${product.name} is currently out of stock.`;
  }

  const cart = await Cart.findOne({
    user: userId,
  });

  if (!cart) {
    const newCart = await Cart.create({
      user: userId,
      items: [
        {
          product: productId,
          quantity: Math.min(quantity, product.stock),
        },
      ],
    });

    return `${product.name} has been added to your cart successfully. 🛒`;
  }

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId.toString()
  );

  if (existingItem) {
    const updatedQuantity = existingItem.quantity + quantity;

    if (updatedQuantity > product.stock) {
      return `Only ${product.stock} units of ${product.name} are currently available.`;
    }

    existingItem.quantity = updatedQuantity;
  } else {
    cart.items.push({
      product: productId,
      quantity: Math.min(quantity, product.stock),
    });
  }

  await cart.save();

  return `${product.name} has been added to your cart successfully. 🛒`;
};

// -----------------------------------------------------------------------------
// ADD PRODUCT TO WISHLIST
// -----------------------------------------------------------------------------

const addProductToUserWishlist = async (userId, productId) => {
  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  });

  if (!product) {
    return "Sorry, this product is no longer available.";
  }

  let wishlist = await Wishlist.findOne({
    user: userId,
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: userId,
      products: [productId],
    });

    return `${product.name} has been added to your wishlist. ❤️`;
  }

  const alreadyExists = wishlist.products.some(
    (id) => id.toString() === productId.toString()
  );

  if (alreadyExists) {
    return `${product.name} is already in your wishlist. ❤️`;
  }

  wishlist.products.push(productId);

  await wishlist.save();

  return `${product.name} has been added to your wishlist. ❤️`;
};

// -----------------------------------------------------------------------------
// REMOVE PRODUCT FROM CART
// -----------------------------------------------------------------------------

const removeProductFromUserCart = async (message, userId) => {
  const products = await findProductsByChatMessage(message);

  if (!products.length) {
    return "I couldn't find the product you want to remove. Please mention its name.";
  }

  if (products.length > 1) {
    return "I found multiple matching products. Please mention the exact product name.";
  }

  const product = products[0];

  const cart = await Cart.findOne({
    user: userId,
  });

  if (!cart || !cart.items.length) {
    return "Your cart is currently empty.";
  }

  const productId = product._id.toString();

  const item = cart.items.find(
    (cartItem) => cartItem.product.toString() === productId
  );

  if (!item) {
    return "That product is not currently in your cart.";
  }

  item.deleteOne();

  await cart.save();

  return `${product.name} has been removed from your cart. 🛒`;
};

// -----------------------------------------------------------------------------
// REMOVE PRODUCT FROM WISHLIST
// -----------------------------------------------------------------------------

const removeProductFromUserWishlist = async (message, userId) => {
  const products = await findProductsByChatMessage(message);

  if (!products.length) {
    return "I couldn't find the product you want to remove. Please mention its name.";
  }

  if (products.length > 1) {
    return "I found multiple matching products. Please mention the exact product name.";
  }

  const product = products[0];

  const wishlist = await Wishlist.findOne({
    user: userId,
  });

  if (!wishlist || !wishlist.products.length) {
    return "Your wishlist is currently empty.";
  }

  const productId = product._id.toString();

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

  return `${product.name} has been removed from your wishlist. ❤️`;
};

// -----------------------------------------------------------------------------
// CLEAR CART
// -----------------------------------------------------------------------------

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

// -----------------------------------------------------------------------------
// CLEAR WISHLIST
// -----------------------------------------------------------------------------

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

// -----------------------------------------------------------------------------
// VIEW CART
// -----------------------------------------------------------------------------

const getUserCartResponse = async (userId, res) => {
  const cart = await Cart.findOne({
    user: userId,
  }).populate("items.product");

  if (!cart || !cart.items.length) {
    return sendReply(res, "Your shopping cart is currently empty. 🛒");
  }

  let total = 0;

  let reply = "Here is your shopping cart:\n\n";

  const formattedItems = [];

  cart.items.forEach((item, index) => {
    const product = item.product;

    if (!product) return;

    const quantity = item.quantity || 1;
    const subtotal = product.price * quantity;

    total += subtotal;

    reply += `${index + 1}. ${product.name}\n`;
    reply += `   Price: ${formatPrice(product.price, product.currency || "INR")}\n`;
    reply += `   Quantity: ${quantity}\n`;
    reply += `   Subtotal: ${formatPrice(subtotal, product.currency || "INR")}\n\n`;

    formattedItems.push({
      product: formatProduct(product),
      quantity,
      subtotal,
    });
  });

  reply += `Total: ${formatPrice(total, "INR")}\n\n`;
  reply += "Would you like to continue shopping or proceed to checkout?";

  return sendReply(res, reply, {
    cart: {
      items: formattedItems,
      total,
    },
  });
};

// -----------------------------------------------------------------------------
// VIEW WISHLIST
// -----------------------------------------------------------------------------

const getUserWishlistResponse = async (userId, res) => {
  const wishlist = await Wishlist.findOne({
    user: userId,
  }).populate("products");

  if (!wishlist || !wishlist.products.length) {
    return sendReply(res, "Your wishlist is currently empty. ❤️");
  }

  const products = wishlist.products.filter(Boolean);

  if (!products.length) {
    return sendReply(res, "Your wishlist is currently empty. ❤️");
  }

  return sendReply(
    res,
    createProductListReply(products, "Here are your wishlist products"),
    {
      products: products.map(formatProduct),
    }
  );
};
// -----------------------------------------------------------------------------
// ORDER TRACKING
// -----------------------------------------------------------------------------

const getOrderTrackingResponse = async (userId, res) => {
  const orders = await Order.find({
    user: userId,
  })
    .sort({
      createdAt: -1,
    })
    .limit(5)
    .lean();

  if (!orders.length) {
    return sendReply(
      res,
      "I couldn't find any orders in your account. Once you place an order, you can track it here."
    );
  }

  let reply = "Here are your five most recent orders:\n\n";

  orders.forEach((order, index) => {
    reply += `${index + 1}. Order ID: ${order._id}\n`;
    reply += `Status: ${order.orderStatus || "Processing"}\n`;
    reply += `Payment Status: ${order.paymentStatus || "Not specified"}\n`;
    reply += `Total Amount: ${formatPrice(
      order.totalAmount || 0,
      order.currency || "INR"
    )}\n`;

    if (order.createdAt) {
      reply += `Order Date: ${new Date(
        order.createdAt
      ).toLocaleDateString("en-IN")}\n`;
    }

    reply += "\n";
  });

  reply += "Would you like help with anything else regarding your order?";

  return sendReply(res, reply, {
    orders,
  });
};
// -----------------------------------------------------------------------------
// CUSTOMER SUPPORT FAQS
// -----------------------------------------------------------------------------

const getStoreFAQResponse = (message) => {
  const text = normalizeText(message);

  // GREETINGS
  if (isGreeting(message)) {
    return "Hello! Welcome to our store. 😊 I'm your shopping assistant. I can help you find products, explore categories, check prices, manage your cart and wishlist, and track your orders. How can I help you today?";
  }

  // THANK YOU
  if (isThanks(message)) {
    return "You're most welcome! 😊 I'm happy to help. Let me know if you need anything else.";
  }

  // PAYMENT METHODS
  if (
    /\b(payment methods|payment options|how can i pay|how to pay|payment available|online payment)\b/.test(text)
  ) {
    return "You can select from the payment options enabled on our checkout page. Please proceed to checkout to see the currently available payment methods.";
  }

  // RAZORPAY
  if (
    /\b(razorpay|online payment gateway|card payment|upi payment|payment gateway)\b/.test(text)
  ) {
    return "Our website supports online payments through Razorpay. The payment options available to you will appear when you proceed to checkout. Please never share your OTP, PIN or banking password with anyone.";
  }

  // CASH ON DELIVERY
  if (
    /\b(cash on delivery|cod|pay on delivery)\b/.test(text)
  ) {
    return "If Cash on Delivery is enabled for your order, you will see it as a payment option during checkout. Please check the available options before placing your order.";
  }

  // PAYMENT FAILURE
  if (
    /\b(payment failed|payment failure|money deducted|amount deducted|payment unsuccessful|transaction failed)\b/.test(text)
  ) {
    return "If your payment failed but money was deducted, please check your bank or payment provider for the transaction status. Also check your order history before attempting another payment. If the issue continues, contact customer support with your transaction details.";
  }

  // PAYMENT SUCCESS
  if (
    /\b(payment successful|payment completed|payment received|paid successfully)\b/.test(text)
  ) {
    return "You can verify your payment status by checking your order details in your account. If the payment is successful but your order is not showing, please contact customer support.";
  }

  // SHIPPING CHARGES
  if (
    /\b(shipping charge|delivery charge|shipping fee|delivery fee|delivery cost)\b/.test(text)
  ) {
    return "Shipping and delivery charges, if applicable, are displayed in your checkout order summary before you place your order.";
  }

  // FREE SHIPPING
  if (
    /\b(free delivery|free shipping)\b/.test(text)
  ) {
    return "Please check your checkout page for any free-delivery offers or eligibility conditions currently available.";
  }

  // DELIVERY TIME
  if (
    /\b(delivery time|when will.*arrive|how long.*delivery|expected delivery|when.*deliver)\b/.test(text)
  ) {
    return "You can check your order details for available delivery information. I don't have access to a verified delivery estimate for your location.";
  }

  // ORDER STATUS
  if (
    /\b(order status|where is my order|track my order|track order|order tracking)\b/.test(text)
  ) {
    return {
      requiresLogin: true,
      message: "Please log in to your account so I can help you check your recent orders.",
    };
  }

  // ORDER CANCELLATION
  if (
    /\b(cancel order|cancel my order|order cancellation|cancel purchase)\b/.test(text)
  ) {
    return "For order cancellation, please check your order details or contact customer support. Whether an order can be cancelled depends on its current status and your store's cancellation policy.";
  }

  // RETURNS
  if (
    /\b(return policy|return product|return item|how to return|exchange product|exchange item)\b/.test(text)
  ) {
    return "For return and exchange eligibility, please refer to the return policy displayed on our website or contact customer support. I don't have verified return-policy conditions available.";
  }

  // REFUNDS
  if (
    /\b(refund|money back|refund status|when will i get my money)\b/.test(text)
  ) {
    return "For refund-related questions, please contact customer support with your order details. Refund eligibility and processing time depend on the store's refund policy and payment provider.";
  }

  // COUPONS
  if (
    /\b(coupon|coupon code|discount code|promo code|promocode|apply discount)\b/.test(text)
  ) {
    return "You can apply an available coupon code during checkout. Enter the code in the coupon section and validate it before placing your order.";
  }

  // ACCOUNT
  if (
    /\b(my account|account details|profile|edit profile|update profile)\b/.test(text)
  ) {
    return {
      requiresLogin: true,
      message: "Please log in to access your account details and manage your profile.",
    };
  }

  // REGISTRATION
  if (
    /\b(register|registration|create account|sign up|signup)\b/.test(text)
  ) {
    return "You can create a new account by visiting the Register or Sign Up page on our website. Enter your required details and submit the registration form.";
  }

  // LOGIN
  if (
    /\b(login|log in|sign in|signin|forgot password|reset password)\b/.test(text)
  ) {
    return "You can log in using your registered email address and password. If you have forgotten your password, use the password recovery option if it is available on the login page.";
  }

  // CONTACT
  if (
    /\b(contact|customer support|customer care|help center|support team|contact details)\b/.test(text)
  ) {
    return "For assistance with your order, payments or account, please visit the Contact Us page on our website.";
  }

  // SIZE
  if (
    /\b(size guide|available sizes|which size|size chart|clothing size)\b/.test(text)
  ) {
    return "Available sizes depend on the individual product. Open the product details page to check its available size options before adding it to your cart.";
  }

  // COLOUR
  if (
    /\b(available colours|available colors|which colours|which colors|colour options|color options)\b/.test(text)
  ) {
    return "Available colours depend on the selected product. Please check its product details page for the available colour options.";
  }

  // STOCK
  if (
    /\b(out of stock|restock|back in stock|when.*available)\b/.test(text)
  ) {
    return "Product availability can change. Please check the product page for its latest stock status.";
  }

  // WEBSITE FEATURES
  if (
    /\b(what can you do|your features|how can you help|help me shop)\b/.test(text)
  ) {
    return "I can help you search products, find products within your budget, explore categories, get recommendations, check product details, manage your cart and wishlist, track your orders, and answer common shopping questions. 😊";
  }

  return null;
};

// =========================
// MAIN CHATBOT CONTROLLER
// =========================

export const handleChatbotMessage = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    // 1. Validate the incoming message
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

    // 2. Validate conversation history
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
    const normalizedMessage = normalizeText(cleanMessage);
    const userId = req.user?._id;

    // 3. Check the last assistant message
    const lastAssistantMessage = [...history]
      .reverse()
      .find((item) => item.role === "assistant");

    const lastAssistantText =
      lastAssistantMessage?.text || "";

    // ==================================
    // 4. HANDLE CLEAR CART CONFIRMATION
    // ==================================

    if (
      isConfirmation(cleanMessage) &&
      lastAssistantText.includes(
        "Are you sure you want to clear your entire cart?"
      )
    ) {
      if (!userId) {
        return sendReply(
          res,
          "Please log in to manage your cart."
        );
      }

      const reply = await clearUserCart(userId);
      return sendReply(res, reply);
    }

    // ==================================
    // 5. HANDLE CLEAR WISHLIST CONFIRMATION
    // ==================================

    if (
      isConfirmation(cleanMessage) &&
      lastAssistantText.includes(
        "Are you sure you want to clear your entire wishlist?"
      )
    ) {
      if (!userId) {
        return sendReply(
          res,
          "Please log in to manage your wishlist."
        );
      }

      const reply = await clearUserWishlist(userId);
      return sendReply(res, reply);
    }

    // ==================================
    // 6. HANDLE CANCEL CONFIRMATION
    // ==================================

    if (
      /^(no|nope|cancel|don't|do not|stop)$/i.test(
        normalizedMessage
      ) &&
      (
        lastAssistantText.includes(
          "Are you sure you want to clear your entire cart?"
        ) ||
        lastAssistantText.includes(
          "Are you sure you want to clear your entire wishlist?"
        )
      )
    ) {
      return sendReply(
        res,
        "No problem! No changes were made. 😊"
      );
    }

    // ==================================
    // 7. GREETING
    // ==================================

    if (isGreeting(cleanMessage)) {
      return sendReply(
        res,
        "Hello! 👋 Welcome to our store. I can help you find products, explore categories, check prices, manage your cart and wishlist, and track your orders. What are you looking for today?"
      );
    }

    // ==================================
    // 8. THANK YOU
    // ==================================

    if (isThanks(cleanMessage)) {
      return sendReply(
        res,
        "You're welcome! 😊 I'm happy to help. Let me know if you need anything else."
      );
    }

    // ==================================
    // 9. HANDLE STORE FAQ
    // ==================================

    const faqReply = getStoreFAQResponse(cleanMessage);

    if (faqReply) {
      if (
        typeof faqReply === "object" &&
        faqReply.requiresLogin
      ) {
        if (!userId) {
          return sendReply(res, faqReply.message);
        }

        if (isOrderTrackingQuery(cleanMessage)) {
          return getOrderTrackingResponse(userId, res);
        }

        return sendReply(res, faqReply.message);
      }

      return sendReply(res, faqReply);
    }

    // ==================================
    // 10. CHECK LOGIN FOR PERSONAL ACTIONS
    // ==================================

    const actionIntent =
      isAddToCartIntent(cleanMessage) ||
      isAddToWishlistIntent(cleanMessage) ||
      isRemoveFromCartIntent(cleanMessage) ||
      isRemoveFromWishlistIntent(cleanMessage) ||
      isClearCartIntent(cleanMessage) ||
      isClearWishlistIntent(cleanMessage);

    if (actionIntent && !userId) {
      return sendReply(
        res,
        "Please log in to your account before changing your cart or wishlist. 😊"
      );
    }

    // ==================================
    // 11. ADD PRODUCT TO WISHLIST
    // ==================================

    if (isAddToWishlistIntent(cleanMessage)) {
      const selectedProduct =
        await getSelectedProductFromHistory(
          cleanMessage,
          history
        );

      if (selectedProduct) {
        const reply = await addProductToUserWishlist(
          userId,
          selectedProduct._id
        );

        return sendReply(res, reply);
      }

      const products =
        await findProductsByChatMessage(cleanMessage);

      if (products.length === 1) {
        const reply = await addProductToUserWishlist(
          userId,
          products[0]._id
        );

        return sendReply(res, reply);
      }

      if (products.length > 1) {
        return sendReply(
          res,
          createProductListReply(
            products,
            "I found multiple matching products. Which one would you like to add to your wishlist?"
          )
        );
      }

      return sendReply(
        res,
        "I couldn't find that product. Please mention its exact name or brand."
      );
    }

    // ==================================
    // 12. REMOVE PRODUCT FROM WISHLIST
    // ==================================

    if (isRemoveFromWishlistIntent(cleanMessage)) {
      const reply = await removeProductFromUserWishlist(
        cleanMessage,
        userId
      );

      return sendReply(res, reply);
    }

    // ==================================
    // 13. ADD PRODUCT TO CART
    // ==================================

    if (isAddToCartIntent(cleanMessage)) {
      const selectedProduct =
        await getSelectedProductFromHistory(
          cleanMessage,
          history
        );

      if (selectedProduct) {
        const quantity = getRequestedQuantity(cleanMessage);

        const reply = await addProductToUserCart(
          userId,
          selectedProduct._id,
          quantity
        );

        return sendReply(res, reply);
      }

      const products =
        await findProductsByChatMessage(cleanMessage);

      if (!products.length) {
        return sendReply(
          res,
          "I couldn't find that product. Please mention its exact name or brand."
        );
      }

      if (products.length > 1) {
        return sendReply(
          res,
          createProductListReply(
            products,
            "I found multiple matching products. Which one would you like to add to your cart?"
          )
        );
      }

      const reply = await addProductToUserCart(
        userId,
        products[0]._id,
        getRequestedQuantity(cleanMessage)
      );

      return sendReply(res, reply);
    }

    // ==================================
    // 14. REMOVE PRODUCT FROM CART
    // ==================================

    if (isRemoveFromCartIntent(cleanMessage)) {
      const reply = await removeProductFromUserCart(
        cleanMessage,
        userId
      );

      return sendReply(res, reply);
    }

    // ==================================
    // 15. CLEAR CART
    // ==================================

    if (isClearCartIntent(cleanMessage)) {
      return sendReply(
        res,
        "Are you sure you want to clear your entire cart? Reply YES to confirm."
      );
    }

    // ==================================
    // 16. CLEAR WISHLIST
    // ==================================

    if (isClearWishlistIntent(cleanMessage)) {
      return sendReply(
        res,
        "Are you sure you want to clear your entire wishlist? Reply YES to confirm."
      );
    }

    // ==================================
    // 17. VIEW CART
    // ==================================

    if (isCartQuery(cleanMessage)) {
      if (!userId) {
        return sendReply(
          res,
          "Please log in to view your personal shopping cart. 😊"
        );
      }

      return getUserCartResponse(userId, res);
    }

    // ==================================
    // 18. VIEW WISHLIST
    // ==================================

    if (isWishlistQuery(cleanMessage)) {
      if (!userId) {
        return sendReply(
          res,
          "Please log in to view your personal wishlist. ❤️"
        );
      }

      return getUserWishlistResponse(userId, res);
    }

    // ==================================
    // 19. ORDER TRACKING
    // ==================================

    if (isOrderTrackingQuery(cleanMessage)) {
      if (!userId) {
        return sendReply(
          res,
          "Please log in to your account to track your orders."
        );
      }

      return getOrderTrackingResponse(userId, res);
    }

    // ==================================
    // 20. CATEGORY QUERIES
    // ==================================

    if (isCategoryQuery(cleanMessage)) {
      return handleCategoryQuery(
        cleanMessage,
        res
      );
    }

    // ==================================
    // 21. BUDGET-BASED PRODUCT SEARCH
    // ==================================

    const priceFilter = getPriceFilter(cleanMessage);

    if (priceFilter && isProductQuery(cleanMessage)) {
      return handleBudgetQuery(
        cleanMessage,
        res
      );
    }

    // ==================================
    // 22. STOCK / AVAILABILITY QUESTIONS
    // ==================================

    if (isStockQuery(cleanMessage)) {
      return handleStockQuery(
        cleanMessage,
        res
      );
    }

    // ==================================
    // 23. PRODUCT DETAILS
    // ==================================

    if (isProductDetailsQuery(cleanMessage)) {
      return handleProductDetails(
        cleanMessage,
        res
      );
    }

    // ==================================
    // 24. PRODUCT RECOMMENDATIONS
    // ==================================

    if (isRecommendationQuery(cleanMessage)) {
      return handleRecommendations(
        cleanMessage,
        res
      );
    }

    // ==================================
    // 25. GENERAL PRODUCT SEARCH
    // ==================================

    if (isProductQuery(cleanMessage)) {
      return handleProductSearch(
        cleanMessage,
        res
      );
    }

    // ==================================
    // 26. GENERAL WEBSITE QUESTIONS
    // ==================================

    const products = await Product.find({
      isActive: true,
    })
      .select(
        "name price currency brand category description stock image"
      )
      .populate("category", "name")
      .limit(30)
      .lean();

    const categories = await getActiveCategories();

    const reply = await generateChatbotResponse({
      message: cleanMessage,
      history,
      products,
      categories,
    });

    return sendReply(res, reply);

  } catch (error) {
    console.error("Chatbot Error:", error);

    return res.status(500).json({
      success: false,
      message:
        "Unable to process your message. Please try again.",
    });
  }
};