import { useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";

function Layout({ children, isAuthenticated = false }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleMenuToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        isAuthenticated={isAuthenticated}
        onMenuToggle={handleMenuToggle}
      />

      <div className="flex">
        {/* Sidebar - only show when authenticated */}
        {isAuthenticated && (
          <Sidebar
            isOpen={sidebarOpen}
            onClose={handleSidebarClose}
            isAuthenticated={isAuthenticated}
          />
        )}

        {/* Main content */}
        <main className={`flex-1 ${isAuthenticated ? 'md:ml-0' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;