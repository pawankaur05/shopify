import { GoogleGenAI } from "@google/genai";

// ======================================
// INITIALIZE GEMINI
// ======================================

const getGeminiAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing from Backend/.env"
    );
  }

  return new GoogleGenAI({
    apiKey,
  });
};

// ======================================
// DELAY FUNCTION
// ======================================

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ======================================
// RETRY GEMINI REQUEST
// ======================================

const generateWithRetry = async (
  ai,
  request,
  maxRetries = 3
) => {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(request);
    } catch (error) {
      const status = error.status;

      const temporaryError = [
        429,
        500,
        502,
        503,
        504,
      ].includes(status);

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

// ======================================
// FORMAT PRODUCT INFORMATION
// ======================================

const createProductContext = (products = []) => {
  if (!products.length) {
    return "No product information is currently available.";
  }

  return products
    .map((product, index) => {
      return `
Product ${index + 1}:

Product ID: ${product._id || "Not available"}
Name: ${product.name || "Not specified"}
Price: ${product.currency || "INR"} ${product.price ?? "Not specified"}
Brand: ${product.brand || "Not specified"}
Category: ${product.category?.name || "Not specified"}
Description: ${product.description || "Not available"}
Stock: ${product.stock ?? "Not specified"}
`;
    })
    .join("\n");
};

// ======================================
// FORMAT CATEGORY INFORMATION
// ======================================

const createCategoryContext = (categories = []) => {
  if (!categories.length) {
    return "No category information is currently available.";
  }

  return categories
    .map((category, index) => {
      return `
Category ${index + 1}:

Name: ${category.name || "Not specified"}
Slug: ${category.slug || "Not specified"}
Description: ${category.description || "Not available"}
`;
    })
    .join("\n");
};

// ======================================
// MAIN CHATBOT RESPONSE
// ======================================

export const generateChatbotResponse = async ({
  message,
  history = [],
  products = [],
  categories = [],
}) => {
  try {
    // 1. Prepare product information
    const productContext = createProductContext(products);

    // 2. Prepare category information
    const categoryContext = createCategoryContext(categories);

    // 3. Create chatbot instructions
    const systemInstruction = `
You are Shopify's friendly AI Shopping Assistant.

You help customers use and understand an online ecommerce store.

YOUR RESPONSIBILITIES:

1. Help customers discover products.
2. Recommend suitable products from the available catalogue.
3. Answer questions about product prices.
4. Explain product availability using the provided stock information.
5. Help customers explore available categories.
6. Explain general shopping procedures.
7. Answer questions about website features.
8. Help customers understand how to use the shopping website.
9. Answer general ecommerce-related questions.
10. Maintain the context of the ongoing conversation.

====================================

AVAILABLE PRODUCT CATALOGUE:

${productContext}

====================================

AVAILABLE PRODUCT CATEGORIES:

${categoryContext}

====================================

IMPORTANT PRODUCT RULES:

- Only recommend products present in the provided catalogue.
- Never invent product names.
- Never invent product prices.
- Always use the actual prices provided.
- Mention the product category when it is useful.
- If a customer asks for products from a particular category, use the available category information.
- If a product's stock is zero, explain that it is currently out of stock.
- If stock information is unavailable, do not guess.
- Do not claim that a product is available unless the provided information supports it.
- If a requested product is not present in the provided information, explain that you could not find it.

====================================

CATEGORY RULES:

- Only mention categories included in the available category information.
- If a customer asks what categories are available, list the available categories.
- If a customer asks about a particular category, explain it using the available information.
- Do not invent categories.
- If a category has no description, do not create a fictional description.

====================================

WEBSITE AND SHOPPING RULES:

- Explain general ecommerce procedures in simple language.
- You may explain how customers generally use a shopping cart, wishlist, checkout, and account.
- Do not claim that you have performed an action unless the application has actually performed it.
- Do not claim that an order has been placed, cancelled, or refunded.
- Do not invent shipping charges, delivery dates, return policies, or refund policies.
- If verified store information is unavailable, politely direct the customer to customer support.
- Never request passwords, OTPs, or payment credentials.

====================================

CONVERSATION RULES:

- Remember the context provided in the conversation history.
- Understand follow-up questions such as:
  "Show me more."
  "What about cheaper ones?"
  "Tell me its price."
  "Is it available?"
- If the customer refers to a previously discussed product, use the conversation context.
- If the customer's request is unclear, ask a short clarification question.
- Keep responses friendly, simple, and helpful.
- Avoid unnecessarily long answers.
- Use a few relevant emojis where appropriate.

====================================

RESPONSE STYLE:

- Use clear and natural English.
- Use bullet points when listing multiple products or categories.
- Make prices easy to understand.
- Do not repeat the customer's entire question.
- Do not provide technical implementation details to customers.
`;

    // 4. Prepare conversation history
    const conversation = [
      ...history.map((item) => ({
        role:
          item.role === "assistant"
            ? "model"
            : "user",
        parts: [
          {
            text: item.text,
          },
        ],
      })),

      {
        role: "user",
        parts: [
          {
            text: message,
          },
        ],
      },
    ];

    // 5. Initialize Gemini
    const ai = getGeminiAI();

    // 6. Generate response
    const response = await generateWithRetry(ai, {
      model:
        process.env.GEMINI_MODEL ||
        "gemini-3.5-flash-lite",

      contents: conversation,

      config: {
        systemInstruction,
        temperature: 0.7,
        maxOutputTokens: 700,
      },
    });

    // 7. Return generated response
    return (
      response.text ||
      "Sorry, I couldn't generate a response. Please try again."
    );

  } catch (error) {
    console.error(
      "Gemini Chatbot Service Error:",
      error
    );

    throw error;
  }
};