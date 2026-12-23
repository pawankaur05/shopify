import API from "./api";

export const sendChatbotMessage = async (message, history = []) => {
  const response = await API.post("/chatbot", {
    message,
    history,
  });

  return response.data;
};