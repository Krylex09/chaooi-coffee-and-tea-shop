import { Link, useNavigate } from "react-router-dom";
import { Award, Ticket, Package, LogOut, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import RevealOnScroll from "../components/RevealOnScroll";

export default function AccountPage() {
  const { currentUser, logout, setIsAuthModalOpen } = useAuth();
  const navigate = useNavigate();

  if (!currentUser) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <h2 style={{ fontSize: "2.2rem", marginBottom: 12 }}>Bạn chưa đăng nhập</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>
          Vui lòng đăng nhập để xem điểm tích lũy, ví voucher và lịch sử đặt hàng.
        </p>
        <button className="btn-primary" onClick={() => setIsAuthModalOpen(true)}>
          Đăng nhập ngay
        </button>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="container" style={{ paddingTop: 44 }}>
      {/* Thông tin tài khoản */}
      <RevealOnScroll>
      <div
        style={{
          background: "#fff",
          borderRadius: 28,
          padding: "32px 36px",
          border: "1px solid var(--border-light)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 20,
          marginBottom: 36
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--bg-sand)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <User size={28} color="var(--text-dark)" />
          </div>
          <div>
            <h1 style={{ fontSize: "2.2rem" }}>{currentUser.name}</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
              {currentUser.email} • {currentUser.phone}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ background: "var(--bg-sand)", padding: "10px 20px", borderRadius: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <Award size={20} color="var(--accent)" />
            <span style={{ fontWeight: 700 }}>{currentUser.points} điểm</span>
          </div>
          <button className="btn-outline" onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: 6, color: "#B83B3B" }}>
            <LogOut size={16} /> Đăng xuất
          </button>
        </div>
      </div>
      </RevealOnScroll>

      {/* Chia 2 cột: Ví Voucher & Lịch sử đơn hàng */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 32, alignItems: "start" }}>
        {/* Cột 1: Ví Voucher */}
        <RevealOnScroll>
        <div style={{ background: "#fff", borderRadius: 24, padding: 28, border: "1px solid var(--border-light)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontSize: "1.6rem", display: "flex", alignItems: "center", gap: 8 }}>
              <Ticket size={20} color="var(--accent)" /> Ví Voucher ({currentUser.vouchers.length})
            </h3>
            <Link to="/rewards" style={{ fontSize: "0.85rem", color: "var(--accent)", fontWeight: 600 }}>
              + Đổi thêm
            </Link>
          </div>

          {currentUser.vouchers.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
              Bạn chưa đổi mã ưu đãi nào. Ghé trang Đổi thưởng để dùng điểm nhé!
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {currentUser.vouchers.map((v, idx) => (
                <RevealOnScroll key={`${v.code}-${idx}`} delay={idx * 60}>
                <div
                  style={{
                    padding: 16,
                    borderRadius: 16,
                    background: v.isUsed ? "#F5F5F5" : "var(--bg-cream)",
                    border: "1px dashed var(--accent)",
                    opacity: v.isUsed ? 0.6 : 1
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontWeight: 700, color: "var(--accent)", fontSize: "1rem" }}>{v.code}</span>
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, padding: "3px 10px", borderRadius: 999, background: v.isUsed ? "#DDD" : "#E8F5E9", color: v.isUsed ? "#666" : "#2E7D32" }}>
                      {v.isUsed ? "Đã sử dụng" : "Khả dụng"}
                    </span>
                  </div>
                  <p style={{ fontWeight: 600, fontSize: "0.9rem", marginTop: 4 }}>{v.title}</p>
                  <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Ngày đổi: {v.redeemedAt}</span>
                </div>
                </RevealOnScroll>
              ))}
            </div>
          )}
        </div>
        </RevealOnScroll>

        {/* Cột 2: Lịch sử đơn hàng */}
        <RevealOnScroll delay={100}>
        <div style={{ background: "#fff", borderRadius: 24, padding: 28, border: "1px solid var(--border-light)" }}>
          <h3 style={{ fontSize: "1.6rem", display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
            <Package size={20} color="var(--accent)" /> Lịch sử đơn hàng ({currentUser.orders.length})
          </h3>

          {currentUser.orders.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
              Bạn chưa có đơn hàng nào. Đặt ly nước đầu tiên để tích điểm ngay!
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {currentUser.orders.map((order, index) => (
                <RevealOnScroll key={order.orderId} delay={index * 60}>
                <div
                  style={{ padding: 18, borderRadius: 18, border: "1px solid var(--border-light)", background: "var(--bg-cream)" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontWeight: 700 }}>{order.orderId}</span>
                    <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{order.date}</span>
                  </div>

                  <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 8 }}>
                    Hình thức: <strong>{order.deliveryMethod === "ship" ? "Giao tận nơi" : `Nhận tại ${order.pickupStore}`}</strong>
                  </p>

                  <div style={{ fontSize: "0.85rem", marginBottom: 10 }}>
                    {order.items.map((item, i) => (
                      <div key={i}>
                        • {item.quantity}x {item.name} {item.isDrink ? `(Size ${item.size})` : ""}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: "1px solid var(--border-light)" }}>
                    <span style={{ fontSize: "0.82rem", color: "#2E7D32", fontWeight: 600 }}>
                      +{order.earnedPoints} điểm tích lũy
                    </span>
                    <span style={{ fontWeight: 700, fontSize: "1.05rem" }}>
                      {order.finalTotal.toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                </div>
                </RevealOnScroll>
              ))}
            </div>
          )}
        </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}