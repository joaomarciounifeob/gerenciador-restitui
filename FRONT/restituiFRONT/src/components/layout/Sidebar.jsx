import {
  Home,
  BarChart3,
  FileText,
  User,
  Settings,
  HelpCircle,
  X
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

function Sidebar({ isOpen, onClose, isAuthenticated = false }) {
  const { user } = useAuth();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Membros", href: "/members", icon: User },
    { name: "Novo Membro", href: "/members/new", icon: FileText },
    { name: "Configurações", href: "/settings", icon: Settings }
  ];

  const publicNavigation = [
    { name: "Início", href: "/", icon: Home },
    { name: "Entrar", href: "/login", icon: User },
    { name: "Cadastrar", href: "/register", icon: FileText }
  ];

  const currentNavigation = isAuthenticated ? navigation : publicNavigation;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:inset-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Menu</h2>
          <button
            onClick={onClose}
            className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-8 px-4">
          <ul className="space-y-2">
            {currentNavigation.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className="group flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-md hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    onClick={() => {
                      // Close sidebar on mobile when item is clicked
                      if (window.innerWidth < 768) {
                        onClose();
                      }
                    }}
                  >
                    <Icon className="h-5 w-5 mr-3 text-gray-400 group-hover:text-blue-600" />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700">
                {isAuthenticated ? user?.name || "Usuário" : "Visitante"}
              </p>
              <p className="text-xs text-gray-500">
                {isAuthenticated ? user?.role || "membro" : "Faça login"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Sidebar;