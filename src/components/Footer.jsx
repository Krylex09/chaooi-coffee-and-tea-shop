import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ color: "#FFFFFF", display: "inline-block", marginBottom: "12px" }}>
              chao oi<span style={{ color: "#B87D4B" }}>.</span>
            </Link>
            <p style={{ color: "#B8AFA6", fontSize: "0.92rem", maxWidth: "340px" }}>
              Không gian thưởng thức cà phê phin nguyên bản, trà Nhật Matcha &amp; Houjicha cùng các món bánh thủ công mỗi ngày.
            </p>
          </div>

          <div>
            <h4 style={{ color: "#FFFFFF", marginBottom: "14px" }}>Khám phá</h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem", color: "#B8AFA6" }}>
              <li><Link to="/menu">Thực đơn đồ uống</Link></li>
              <li><Link to="/stores">Hệ thống cửa hàng</Link></li>
              <li><Link to="/rewards">Thành viên &amp; Đổi thưởng</Link></li>
              <li><Link to="/blog">Góc chuyện cà phê</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: "#FFFFFF", marginBottom: "14px" }}>Chính sách</h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem", color: "#B8AFA6" }}>
              <li><Link to="/checkout">Giao hàng tận nơi</Link></li>
              <li><Link to="/track-order">Tra cứu đơn hàng</Link></li>
              <li><Link to="/rewards">Tích điểm thành viên</Link></li>
              <li><Link to="/account">Điều khoản dịch vụ</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: "#FFFFFF", marginBottom: "14px" }}>Liên hệ</h4>
            <p style={{ fontSize: "0.9rem", color: "#B8AFA6", marginBottom: "6px" }}>
              Hotline: <a href="tel:19006868">1900 6868</a>
            </p>
            <p style={{ fontSize: "0.9rem", color: "#B8AFA6" }}>
              Email: <a href="mailto:hello@chaooi.vn">hello@chaooi.vn</a>
            </p>
            <p style={{ fontSize: "0.9rem", color: "#B8AFA6", marginTop: "6px" }}>
              Mở cửa: 07:00 – 22:30
            </p>
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: "0.85rem", color: "#C9BFB5", marginTop: "28px" }}>
          © 2026 chao oi. Coffee &amp; Tea. Đồ án Phát triển &amp; Thiết kế Web.
        </p>
      </div>
    </footer>
  );
}