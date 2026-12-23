export default function ChatbotButton({ isOpen, onClick }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-violet-700 text-3xl text-white shadow-xl transition hover:scale-110 hover:bg-violet-800"
      aria-label={isOpen ? "Close chatbot" : "Open chatbot"}
    >
      {isOpen ? "✕" : "💬"}
    </button>
  );
}