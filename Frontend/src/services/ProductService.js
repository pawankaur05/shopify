import axios from "axios";
import { API_BASE_URL } from "./BackendUrl";

const API = axios.create({
  baseURL: API_BASE_URL,
});

// Get all products
export const getAllProducts = async (params = {}) => {
  const response = await API.get("/products", { params });

  return response.data.products;
};

// Get single product
export const getSingleProduct = async (id) => {
  const response = await API.get(`/products/${id}`);

  return response.data.product;
};

// Search products
export const searchProducts = async (query) => {
  const response = await API.get("/products", {
    params: { search: query },
  });

  return response.data.products;
};

// Get all categories
export const getAllCategories = async () => {
  const response = await API.get("/categories");

  return response.data.categories;
};

// Get products by category
export const getProductsByCategory = async (categoryId) => {
  const response = await API.get("/products", {
    params: { category: categoryId },
  });

  return response.data.products;
};

// Get featured products
export const getFeaturedProducts = async () => {
  const response = await API.get("/products", {
    params: { featured: true },
  });

  return response.data.products;
};