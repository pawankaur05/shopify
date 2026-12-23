import api from "./Api";

// Get logged-in user's cart
export const getCart = async () => {
  const response = await api.get("/cart");

  return response.data.cart;
};

// Add product to cart
export const addToCart = async (productId, quantity = 1, selectedSize = "", selectedColor = "") => {
  const response = await api.post("/cart", {
    productId,
    quantity,
    selectedSize,
    selectedColor,
  });

  return response.data.cart;
};

// Update cart item quantity
export const updateCartItem = async (itemId, quantity) => {
  const response = await api.put(`/cart/${itemId}`, {
    quantity,
  });

  return response.data.cart;
};

// Remove product from cart
export const removeFromCart = async (itemId) => {
  const response = await api.delete(`/cart/${itemId}`);

  return response.data.cart;
};

// Clear entire cart
export const clearCart = async () => {
  const response = await api.delete("/cart");

  return response.data.cart;
};