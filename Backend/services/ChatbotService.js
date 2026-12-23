import { GoogleGenAI } from "@google/genai";

const getGeminiAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from Backend/.env");
  }

  return new GoogleGenAI({
    apiKey,
  });
};

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const generateWithRetry = async (ai, request, maxRetries = 3) => {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(request);
    } catch (error) {
      const status = error.status;

      const temporaryError = [429, 500, 502, 503, 504].includes(status);

      if (!temporaryError || attempt === maxRetries) {
        throw error;
      }

      const waitTime = 1000 * Math.pow(2, attempt);

      console.log(
        `Gemini temporarily unavailable. Retrying in ${waitTime}ms...`
      );

      await delay(waitTime);
    }
  }
};

export const generateChatbotResponse = async ({
  message,
  history = [],
  products = [],
}) => {
  const productContext = products.length
    ? products
        .map(
          (product) => `
          Product Name: ${product.name}
          Price: ${product.currency || "INR"} ${product.price}
          Brand: ${product.brand || "Not specified"}
          Category: ${product.category?.name || "General"}
          Description: ${product.description || "Not available"}
          Stock: ${product.stock ?? "Not specified"}
          `
        )
        .join("\n")
    : "No products are currently available.";

  const systemInstruction = `
    You are Shopify's friendly AI Shopping Assistant.

    Your responsibilities:

    1. Help customers discover products.
    2. Recommend products from the provided product catalogue.
    3. Answer questions about product prices and availability.
    4. Help customers understand shopping procedures.
    5. Answer general ecommerce-related questions.
    6. Keep responses friendly, simple and helpful.

    IMPORTANT RULES:

    - Only recommend products from the provided catalogue.
    - Never invent product names or prices.
    - Always use the actual product prices provided.
    - If a product is unavailable, explain that politely.
    - If you do not know an answer, admit it.
    - Do not claim that an order has been placed or cancelled.
    - Do not request passwords, OTPs or payment credentials.
    - Keep responses concise.

    AVAILABLE PRODUCTS:

    ${productContext}
  `;

  const conversation = [
    ...history.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.text }],
    })),
    {
      role: "user",
      parts: [{ text: message }],
    },
  ];
  const ai = getGeminiAI();
const response = await generateWithRetry(ai, {
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  contents: conversation,
  config: {
    systemInstruction,
    temperature: 0.7,
    maxOutputTokens: 500,
  },
});

  return response.text || "Sorry, I couldn't generate a response.";
};