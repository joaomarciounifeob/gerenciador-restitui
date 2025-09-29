import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import Layout from "@/components/layout/Layout";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import Settings from "@/pages/Settings";
import Members from "@/pages/Members";
import NewMember from "@/pages/NewMember";
import MemberDetail from "@/pages/MemberDetail";
import EditMember from "@/pages/EditMember";
import { Toaster } from "@/components/ui/sonner";

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Routes>
      {/* Rotas públicas */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Layout isAuthenticated={false}>
              <Home />
            </Layout>
          )
        }
      />
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Layout isAuthenticated={false}>
              <Login />
            </Layout>
          )
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Layout isAuthenticated={false}>
              <Register />
            </Layout>
          )
        }
      />

      {/* Rotas protegidas */}
      <Route
        path="/dashboard"
        element={
          isAuthenticated ? (
            <Layout isAuthenticated={true}>
              <Dashboard />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/members"
        element={
          isAuthenticated ? (
            <Layout isAuthenticated={true}>
              <Members />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/members/new"
        element={
          isAuthenticated ? (
            <Layout isAuthenticated={true}>
              <NewMember />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/members/:id"
        element={
          isAuthenticated ? (
            <Layout isAuthenticated={true}>
              <MemberDetail />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/members/:id/edit"
        element={
          isAuthenticated ? (
            <Layout isAuthenticated={true}>
              <EditMember />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/profile"
        element={
          isAuthenticated ? (
            <Layout isAuthenticated={true}>
              <Profile />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/settings"
        element={
          isAuthenticated ? (
            <Layout isAuthenticated={true}>
              <Settings />
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* 404 - Página não encontrada */}
      <Route
        path="*"
        element={
          <Layout isAuthenticated={isAuthenticated}>
            <div className="flex min-h-screen items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                <p className="text-gray-600 mb-8">Página não encontrada</p>
                <a
                  href="/"
                  className="text-blue-600 hover:text-blue-500 font-medium"
                >
                  Voltar ao início
                </a>
              </div>
            </div>
          </Layout>
        }
      />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
