import { useMemo } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import InventoryPage from "./pages/InventoryPage.jsx";
import StorePage from "./pages/StorePage.jsx";
import MedicineDetailsPage from "./pages/MedicineDetailsPage.jsx";
import PrescriptionVerifyPage from "./pages/PrescriptionVerifyPage.jsx";
import MonthlyKitPage from "./pages/MonthlyKitPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { ToastProvider } from "./components/ToastProvider.jsx";

function PrivateRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function AppShell() {
  const location = useLocation();
  const showChrome = useMemo(() => {
    return !["/", "/login", "/signup"].includes(location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      {showChrome ? <Navbar /> : null}
      <main className="pb-10">
        <div key={location.pathname} className="page-animate-in">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <ProfilePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <DashboardPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/inventory"
              element={
                <PrivateRoute>
                  <InventoryPage />
                </PrivateRoute>
              }
            />

            <Route path="/store" element={<StorePage />} />
            <Route path="/store/:id" element={<MedicineDetailsPage />} />

            <Route
              path="/prescription"
              element={
                <PrivateRoute>
                  <PrescriptionVerifyPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/kit"
              element={
                <PrivateRoute>
                  <MonthlyKitPage />
                </PrivateRoute>
              }
            />

            <Route
              path="/cart"
              element={
                <PrivateRoute>
                  <CartPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/checkout"
              element={
                <PrivateRoute>
                  <CheckoutPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <PrivateRoute>
                  <OrdersPage />
                </PrivateRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </main>
      {showChrome ? <Footer /> : null}
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
