
import { Outlet } from "react-router-dom";
import Chatbot from "../components/chatbot/Chatbot";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-white text-gray-900 transition-colors duration-300 dark:bg-gray-950 dark:text-white">

      {/* Customer Navbar */}
      <Navbar />

      {/* Customer pages appear here */}
      <main className="flex-1">
        <Outlet />               //any component
      </main>

      {/* Customer Footer */}
      <Footer />
          <Chatbot />
    </div>
  );
};

export default MainLayout;
