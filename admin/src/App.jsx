import React from "react";
import { Navigate, Route, Routes } from "react-router";
import { useUser } from "./context/AuthContext";
import Loader from "./components/Loader";

// Page Imports
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

import DashboardPage from "./pages/DashboardPage";
import ProductsPage from "./pages/ProductsPage";
import OrdersPage from "./pages/OrdersPage";
import CustomersPage from "./pages/CustomersPage";
import DashboardLayout from "./layouts/DashboardLayout";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function App() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div>
        <Loader />
      </div>
    );
  }

  return (
    <Routes>
      {/* PUBLIC AUTH ROUTES */}
      <Route
        path="/login"
        element={
          isSignedIn ? <Navigate to="/dashboard" replace /> : <LoginPage />
        }
      />
      <Route
        path="/register"
        element={
          isSignedIn ? <Navigate to="/dashboard" replace /> : <RegisterPage />
        }
      />

      {/* ADDED: FORGOT PASSWORD ROUTE */}
      <Route
        path="/forgot-password"
        element={
          isSignedIn ? <Navigate to="/dashboard" replace /> : <ForgotPassword />
        }
      />

      {/* ADDED: RESET PASSWORD ROUTE (With dynamic token param) */}
      <Route
        path="/reset-password/:token"
        element={
          isSignedIn ? <Navigate to="/dashboard" replace /> : <ResetPassword />
        }
      />

      {/* PROTECTED LAYOUT ROUTES */}
      <Route
        path="/"
        element={
          isSignedIn ? <DashboardLayout /> : <Navigate to="/login" replace />
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="customers" element={<CustomersPage />} />
      </Route>

      {/* 404 CATCH-ALL */}
      <Route
        path="*"
        element={<Navigate to={isSignedIn ? "/dashboard" : "/login"} replace />}
      />
    </Routes>
  );
}

export default App;
