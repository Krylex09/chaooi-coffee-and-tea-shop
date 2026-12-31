import { useState, useEffect, useRef } from "react";
import { Routes, Route, useLocation, useNavigationType, useNavigate } from "react-router-dom";
import Lenis from "lenis";
import LatteCravingWidget from "./components/LatteCravingWidget";
import { useMenu } from "./context/MenuContext";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ProductModal from "./components/ProductModal";
import CartDrawer from "./components/CartDrawer";
import AuthModal from "./components/AuthModal";

import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import StoresPage from "./pages/StoresPage";
import RewardsPage from "./pages/RewardsPage";
import BlogPage from "./pages/BlogPage";
import BlogDetailPage from "./pages/BlogDetailPage";
import AccountPage from "./pages/AccountPage";
import CheckoutPage from "./pages/CheckoutPage";
import TrackOrderPage from "./pages/TrackOrderPage";
import AdminPage from "./pages/AdminPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  const { products } = useMenu();
  const [selectedProductModal, setSelectedProductModal] = useState(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const lenisRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;
    window.__chaooiLenis = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      if (window.__chaooiLenis === lenis) {
        delete window.__chaooiLenis;
      }
    };
  }, []);

  useEffect(() => {
    if (navigationType === "POP" && pathname === "/menu") {
      return;
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, navigationType]);

  const shouldAnimateRoute = !(navigationType === "POP" && pathname === "/menu");
  const isAdminRoute = pathname.startsWith("/admin");
  const hideWidgetOnRoutes = pathname === "/checkout" || isAdminRoute;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {!isAdminRoute && <Header />}

      <main style={{ flex: 1 }}>
        <div
          key={pathname}
          className={shouldAnimateRoute ? "page-transition-enter" : undefined}
        >
          <Routes>
            <Route path="/" element={<HomePage onQuickAdd={setSelectedProductModal} />} />
            <Route path="/menu" element={<MenuPage onQuickAdd={setSelectedProductModal} />} />
            <Route path="/product/:id" element={<ProductDetailPage onQuickAdd={setSelectedProductModal} />} />
            <Route path="/stores" element={<StoresPage />} />
            <Route path="/rewards" element={<RewardsPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:id" element={<BlogDetailPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage onGoHome={() => navigate("/")} />} />
          </Routes>
        </div>
      </main>

      {!isAdminRoute && <Footer />}

      {/* AI Mascot góc web + Vòng quay chọn món */}
      {!hideWidgetOnRoutes && (
        <LatteCravingWidget
          items={products.filter((p) => p.isAvailable !== false)}
          onSelectProduct={(item) => setSelectedProductModal(item)}
          onModalToggle={(open) => {
            if (!lenisRef.current) return;
            if (open) lenisRef.current.stop();
            else lenisRef.current.start();
          }}
        />
      )}

      {/* Các Popup & Ngăn kéo dùng chung toàn trang */}
      {selectedProductModal && (
        <ProductModal
          product={selectedProductModal}
          onClose={() => setSelectedProductModal(null)}
        />
      )}
      {!isAdminRoute && <CartDrawer />}
      <AuthModal />
    </div>
  );
}