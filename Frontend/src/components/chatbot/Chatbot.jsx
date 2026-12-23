
import { useState } from "react";

import ChatbotButton from "./ChatbotButton";
import ChatbotWindow from "./ChatbotWindow";

import { sendChatbotMessage } from "../../services/ChatbotService";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! 👋 Welcome to Shopify. I'm your shopping assistant. How can I help you today?",
      products: [],
    },
  ]);

  const [loading, setLoading] = useState(false);

  const handleSendMessage = async (message) => {
    if (!message.trim() || loading) return;

    const userMessage = {
      role: "user",
      text: message,
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setLoading(true);

    try {
      const history = updatedMessages
        .slice(1, -1)
        .map((item) => ({
          role: item.role,
          text: item.text,
        }));

      const response = await sendChatbotMessage(message, history);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: response.reply || "Here is what I found for you.",
          products: response.products || [],
        },
      ]);
    } catch (error) {
      console.error("Chatbot error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry! Something went wrong. Please try again.",
          products: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {isOpen && (
        <ChatbotWindow
          messages={messages}
          loading={loading}
          onClose={() => setIsOpen(false)}
          onSendMessage={handleSendMessage}
        />
      )}

      <ChatbotButton
        isOpen={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      />
    </>
  );
}
