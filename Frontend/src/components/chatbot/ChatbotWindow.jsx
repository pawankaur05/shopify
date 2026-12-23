import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";

export default function ChatbotWindow({
  messages,
  loading,
  onClose,
  onSendMessage,
}) {
  return (
    <div className="fixed bottom-24 right-6 z-50 flex h-[500px] w-[350px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900">

      {/* Header */}

      <div className="flex items-center justify-between bg-violet-700 px-5 py-4 text-white">

        <div>
          <h2 className="font-semibold">
            Shopping Assistant
          </h2>

          <p className="text-xs text-violet-100">
            We're here to help you!
          </p>
        </div>

        <button
          onClick={onClose}
          className="text-xl hover:text-gray-200"
        >
          ✕
        </button>

      </div>

      {/* Messages */}

      <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-4 dark:bg-gray-800">

        {messages.map((message, index) => (
          <ChatMessage
            key={index}
            message={message}
          />
        ))}

        {loading && (
          <div className="text-sm text-gray-500 dark:text-gray-300">
            Assistant is typing...
          </div>
        )}

      </div>

      {/* Input */}

      <ChatInput
        onSendMessage={onSendMessage}
        loading={loading}
      />

    </div>
  );
}