import { useState, useEffect, useRef } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { ShoppingBag, User, Award, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Trang chủ", end: true },
  { to: "/menu", label: "Thực đơn" },
  { to: "/stores", label: "Cửa hàng" },
  { to: "/rewards", label: "Đổi thưởng" },
  { to: "/track-order", label: "Tra cứu đơn" },
  { to: "/blog", label: "Tin tức" }
];

const MENU_EXIT_MS = 220;

export default function Header() {
  const { pathname } = useLocation();
  const { totalItems, setIsCartOpen } = useCart();
  const { currentUser, setIsAuthModalOpen } = useAuth();

  const [isMenuMounted, setIsMenuMounted] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const headerRef = useRef(null);
  const closeTimerRef = useRef(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openMenu = () => {
    clearCloseTimer();
    setIsClosing(false);
    setIsMenuMounted(true);
  };

  const closeMenu = (immediate = false) => {
    clearCloseTimer();
    if (!isMenuMounted) return;

    if (immediate) {
      setIsClosing(false);
      setIsMenuMounted(false);
      return;
    }

    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setIsMenuMounted(false);
      setIsClosing(false);
      closeTimerRef.current = null;
    }, MENU_EXIT_MS);
  };

  const toggleMenu = () => {
    if (isMenuMounted && !isClosing) {
      closeMenu(false);
    } else {
      openMenu();
    }
  };

  useEffect(() => {
    closeMenu(true);
    return () => clearCloseTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!isMenuMounted) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeMenu(false);
    };
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        closeMenu(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMenuMounted]);

  const isExpanded = isMenuMounted && !isClosing;

  return (
    <header className="navbar-wrapper" ref={headerRef}>
      <nav className="navbar" aria-label="Điều hướng chính">
        <Link to="/" className="brand-logo" aria-label="chao oi.">
          <span className="chaooi-wordmark">
            chao<strong className="chaooi-oi">oi.</strong>
          </span>
        </Link>

        {/* Desktop (> 1024px) giữ nguyên hàng link ngang */}
        <ul className="nav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          {currentUser ? (
            <Link
              to="/account"
              className="btn-outline"
              style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 16px" }}
            >
              <Award size={16} color="#B87D4B" />
              <span>{currentUser.points} điểm</span>
            </Link>
          ) : (
            <button
              type="button"
              className="icon-btn"
              title="Đăng nhập / Đăng ký"
              onClick={() => setIsAuthModalOpen(true)}
            >
              <User size={19} />
            </button>
          )}

          <button
            type="button"
            className="icon-btn"
            title="Giỏ hàng"
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingBag size={19} />
            {totalItems > 0 && <span className="badge-count">{totalItems}</span>}
          </button>

          {/* Chỉ hiện trên điện thoại & tablet (<= 1024px) */}
          <button
            type="button"
            className={`icon-btn nav-menu-trigger ${isExpanded ? "is-open" : ""}`}
            aria-label={isExpanded ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            aria-expanded={isExpanded}
            onClick={toggleMenu}
          >
            {isExpanded ? (
              <X size={20} strokeWidth={2.4} />
            ) : (
              <span className="hamburger-lines" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            )}
          </button>
        </div>
      </nav>

      {isMenuMounted && (
        <div
          className={`mobile-nav-dropdown ${isClosing ? "is-closing" : "is-open"}`}
          role="dialog"
          aria-label="Menu trang"
        >
          <div className="mobile-nav-dropdown-inner">
            <nav className="mobile-nav-stack" aria-label="Danh sách trang">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
                  onClick={() => closeMenu(false)}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <Link
              to="/menu"
              className="mobile-nav-cta"
              onClick={() => closeMenu(false)}
            >
              Đặt món ngay
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}