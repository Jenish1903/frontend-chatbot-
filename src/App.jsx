import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import ChatWidget from "./components/ChatWidget";
import AdminPanel from "./components/AdminPanel";

// 1. User Landing Page Component (Home)
const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex flex-col items-center justify-center text-center p-6">
      <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-6">
        Welcome to <span className="text-blue-600">Aimbrill Tech</span>
      </h1>
      <p className="text-lg text-gray-600 max-w-2xl mb-8">
        This is a demo landing page for the Full Stack Developer Assessment.
        <br />
        Click the <strong className="text-blue-600">chat icon</strong> below to test the widget.
      </p>

      {/* Link to Admin Panel */}
      <Link 
        to="/admin" 
        className="mb-10 px-6 py-3 bg-purple-600 text-white rounded-lg shadow hover:bg-purple-700 transition"
      >
        Go to Admin Panel
      </Link>

      {/* Customer Chat Widget (Only visible on User Page) */}
      <ChatWidget />
    </div>
  );
};

// 2. Main App Component with Routing
function App() {
  return (
    <Router>
      <Routes>
        {/* User Route */}
        <Route path="/" element={<Home />} />

        {/* Admin Route */}
        <Route path="/admin" element={
            <div className="relative">
                 {/* Back to Home Button inside Admin Panel */}
                <Link 
                  to="/"
                  className="fixed top-4 right-4 z-50 bg-gray-800 text-white px-4 py-2 rounded shadow-lg text-sm no-underline"
                >
                  Switch to User View
                </Link>
                <AdminPanel />
            </div>
        } />
      </Routes>
    </Router>
  );
}

export default App;