import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h2 style={{ fontSize: "2.2rem", color: "#FFFFFF", marginBottom: "12px" }}>
              chao oi<span style={{ color: "#B87D4B" }}>.</span>
            </h2>
            <p style={{ color: "#B8AFA6", fontSize: "0.92rem", maxWidth: "340px" }}>
              Không gian thưởng thức cà phê phin nguyên bản, trà Nhật Matcha & Houjicha cùng các món bánh thủ công mỗi ngày.
            </p>
          </div>

          <div>
            <h4 style={{ color: "#FFFFFF", marginBottom: "14px" }}>Khám phá</h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem", color: "#B8AFA6" }}>
              <li><Link to="/menu">Thực đơn đồ uống</Link></li>
              <li><Link to="/stores">Hệ thống cửa hàng</Link></li>
              <li><Link to="/rewards">Thành viên & Đổi thưởng</Link></li>
              <li><Link to="/blog">Góc chuyện cà phê</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: "#FFFFFF", marginBottom: "14px" }}>Chính sách</h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem", color: "#B8AFA6" }}>
              <li>Giao hàng tận nơi</li>
              <li>Tích điểm thành viên</li>
              <li>Điều khoản dịch vụ</li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: "#FFFFFF", marginBottom: "14px" }}>Liên hệ</h4>
            <p style={{ fontSize: "0.9rem", color: "#B8AFA6", marginBottom: "6px" }}>Hotline: 1900 6868</p>
            <p style={{ fontSize: "0.9rem", color: "#B8AFA6" }}>Email: hello@chaooi.vn</p>
            <p style={{ fontSize: "0.9rem", color: "#B8AFA6", marginTop: "6px" }}>Mở cửa: 07:00 – 22:30</p>
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: "0.85rem", color: "#8C8279", marginTop: "28px" }}>
          © 2026 chao oi. Coffee & Tea. Đồ án Phát triển & Thiết kế Web.
        </p>
      </div>
    </footer>
  );
}