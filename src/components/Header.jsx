import { NavLink, Link } from "react-router-dom";
import { ShoppingBag, User, Award } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { totalItems, setIsCartOpen } = useCart();
  const { currentUser, setIsAuthModalOpen } = useAuth();

  return (
    <header className="navbar-wrapper">
      <nav className="navbar">
        <Link to="/" className="brand-logo" aria-label="chao oi.">
  <span className="chaooi-wordmark">
    chao <strong className="chaooi-oi">oi.</strong>
  </span>
</Link>

        <ul className="nav-links">
          <li><NavLink to="/">Trang chủ</NavLink></li>
          <li><NavLink to="/menu">Thực đơn</NavLink></li>
          <li><NavLink to="/stores">Cửa hàng</NavLink></li>
          <li><NavLink to="/rewards">Đổi thưởng</NavLink></li>
          <li><NavLink to="/blog">Tin tức</NavLink></li>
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
              className="icon-btn"
              title="Đăng nhập / Đăng ký"
              onClick={() => setIsAuthModalOpen(true)}
            >
              <User size={19} />
            </button>
          )}

          <button
            className="icon-btn"
            title="Giỏ hàng"
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingBag size={19} />
            {totalItems > 0 && <span className="badge-count">{totalItems}</span>}
          </button>
        </div>
      </nav>
    </header>
  );
}