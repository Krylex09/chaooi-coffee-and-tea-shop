import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import {
  Award,
  Ticket,
  Package,
  LogOut,
  User,
  RefreshCw,
  RotateCcw,
  Settings,
  X,
  Trash2,
  KeyRound
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useMenu } from "../context/MenuContext";
import { ordersApi } from "../services/api";
import RevealOnScroll from "../components/RevealOnScroll";

const ORDER_STEPS = [
  { key: "pending", label: "Chờ xác nhận" },
  { key: "preparing", label: "Đang pha chế" },
  { key: "delivering", label: "Đang giao" },
  { key: "completed", label: "Hoàn thành" }
];

export default function AccountPage() {
  const { currentUser, logout, setIsAuthModalOpen, updateProfile, changePassword } = useAuth();
  const { addToCart } = useCart();
  const { products } = useMenu();
  const navigate = useNavigate();

  const [orders, setOrders] = useState(() => currentUser?.orders || []);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [reorderNotice, setReorderNotice] = useState("");

  // State cho Modal Cập nhật hồ sơ & Đổi mật khẩu
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileTab, setProfileTab] = useState("info"); // "info" | "password"
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [addressesInput, setAddressesInput] = useState([]);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalFeedback, setModalFeedback] = useState(null);

  const fetchMyOrders = useCallback(async () => {
    if (!currentUser) return;
    setIsRefreshing(true);
    try {
      const res = await ordersApi.myOrders();
      setOrders(res.orders || []);
    } catch {
      setOrders(currentUser.orders || []);
    } finally {
      setIsRefreshing(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      fetchMyOrders();
    } else {
      setOrders([]);
    }
  }, [currentUser, fetchMyOrders]);

  useEffect(() => {
    document.body.classList.toggle("modal-open", isProfileOpen);
    return () => document.body.classList.remove("modal-open");
  }, [isProfileOpen]);

  if (!currentUser) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <h2 style={{ fontSize: "2.2rem", marginBottom: 12 }}>Bạn chưa đăng nhập</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>
          Vui lòng đăng nhập để xem điểm tích lũy, ví voucher và lịch sử đặt hàng.
        </p>
        <button type="button" className="btn-primary" onClick={() => setIsAuthModalOpen(true)}>
          Đăng nhập ngay
        </button>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const openProfileModal = () => {
    setNameInput(currentUser.name || "");
    setPhoneInput(currentUser.phone || "");
    setAddressesInput(currentUser.savedAddresses || []);
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
    setModalFeedback(null);
    setProfileTab("info");
    setIsProfileOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalFeedback(null);
    try {
      const res = await updateProfile({
        name: nameInput,
        phone: phoneInput,
        savedAddresses: addressesInput
      });
      setModalFeedback({
        type: res.success ? "success" : "error",
        text: res.message || (res.success ? "Đã cập nhật hồ sơ!" : "Cập nhật thất bại!")
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setModalFeedback(null);
    if (newPw !== confirmPw) {
      setModalFeedback({ type: "error", text: "Mật khẩu xác nhận không khớp!" });
      return;
    }

    setSaving(true);
    try {
      const res = await changePassword(currentPw, newPw);
      setModalFeedback({
        type: res.success ? "success" : "error",
        text: res.message || (res.success ? "Đổi mật khẩu thành công!" : "Không thể đổi mật khẩu!")
      });
      if (res.success) {
        setCurrentPw("");
        setNewPw("");
        setConfirmPw("");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = (order) => {
    const orderItems = order.items || [];
    if (orderItems.length === 0) return;

    const productMap = new Map(products.map((p) => [p.id, p]));
    const skippedNames = [];
    let addedCount = 0;

    for (const item of orderItems) {
      const pid = item.productId || item.id;
      const liveProduct = productMap.get(pid);
      if (!liveProduct || liveProduct.isAvailable === false) {
        skippedNames.push(item.name);
        continue;
      }

      addToCart({
        id: pid,
        name: liveProduct.name,
        image: liveProduct.image || item.image,
        isDrink: liveProduct.isDrink !== false,
        matchaType: item.matchaType ?? null,
        milkType: item.milkType ?? null,
        size: item.size || "M",
        sugar: item.sugar ?? null,
        ice: item.ice ?? null,
        toppings: Array.isArray(item.toppings) ? item.toppings : [],
        unitPrice: item.unitPrice,
        quantity: item.quantity || 1
      });
      addedCount += 1;
    }

    if (skippedNames.length > 0) {
      setReorderNotice(
        addedCount > 0
          ? `Đã thêm các món còn hàng. Bỏ qua món tạm hết: ${skippedNames.join(", ")}.`
          : `Các món trong đơn ${order.orderId} hiện đều đang tạm hết.`
      );
      setTimeout(() => setReorderNotice(""), 5000);
    }
  };

  const vouchers = currentUser.vouchers || [];
  const inputStyle = {
    width: "100%",
    minWidth: 0,
    padding: "11px 14px",
    borderRadius: 12,
    border: "1px solid var(--border-light)",
    background: "#fff",
    fontSize: "0.92rem"
  };

  return (
    <div className="container account-page">
      {/* Thông tin tài khoản */}
      <RevealOnScroll>
        <div
          className="account-profile-card"
          style={{
            borderRadius: 28,
            padding: "clamp(20px, 4vw, 32px) clamp(20px, 4vw, 36px)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 20,
            marginBottom: 36
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, minWidth: 0 }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--bg-sand)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <User size={28} color="var(--text-dark)" />
            </div>
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontSize: "clamp(1.7rem, 4vw, 2.2rem)", overflowWrap: "anywhere" }}>{currentUser.name}</h1>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", overflowWrap: "anywhere" }}>
                {currentUser.email} • {currentUser.phone}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div style={{ background: "var(--bg-sand)", padding: "10px 18px", borderRadius: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <Award size={20} color="var(--accent)" />
              <span style={{ fontWeight: 700 }}>{currentUser.points} điểm</span>
            </div>
            <button
              type="button"
              className="btn-outline"
              onClick={openProfileModal}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 16px" }}
            >
              <Settings size={16} /> Hồ sơ
            </button>
            {currentUser.role === "admin" && (
              <Link to="/admin" className="btn-outline" style={{ padding: "10px 18px" }}>
                Quản trị
              </Link>
            )}
            <button
              type="button"
              className="btn-outline"
              onClick={handleLogout}
              style={{ display: "flex", alignItems: "center", gap: 6, color: "#B83B3B", padding: "10px 16px" }}
            >
              <LogOut size={16} /> Đăng xuất
            </button>
          </div>
        </div>
      </RevealOnScroll>

      {/* Chia 2 cột: Ví Voucher & Lịch sử đơn hàng */}
      <div className="account-bottom-grid">
        {/* Cột 1: Ví Voucher */}
        <RevealOnScroll>
          <div className="account-section-card">
            <div className="account-section-header">
              <h3>
                <Ticket size={20} color="var(--accent)" /> Ví Voucher ({vouchers.length})
              </h3>
              <Link to="/rewards" style={{ fontSize: "0.85rem", color: "var(--accent)", fontWeight: 600 }}>
                + Đổi thêm
              </Link>
            </div>

            {vouchers.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                Bạn chưa đổi mã ưu đãi nào. Ghé trang Đổi thưởng để dùng điểm nhé!
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {vouchers.map((v, idx) => (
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
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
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
          <div className="account-section-card">
            <div className="account-section-header">
              <h3>
                <Package size={20} color="var(--accent)" /> Lịch sử đơn hàng ({orders.length})
              </h3>
              <button
                type="button"
                onClick={fetchMyOrders}
                disabled={isRefreshing}
                style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.84rem", color: "var(--accent)", fontWeight: 600 }}
              >
                <RefreshCw size={14} /> {isRefreshing ? "Đang tải..." : "Làm mới"}
              </button>
            </div>

            {reorderNotice && (
              <div style={{ background: "#FFF3E0", color: "#E65100", padding: "10px 14px", borderRadius: 12, fontSize: "0.84rem", fontWeight: 600, marginBottom: 14 }}>
                {reorderNotice}
              </div>
            )}

            {orders.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                Bạn chưa có đơn hàng nào. Đặt ly nước đầu tiên để tích điểm ngay!
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {orders.map((order, index) => {
                  const currentStepIndex = ORDER_STEPS.findIndex(
                    (s) => s.key === (order.status || "pending")
                  );
                  const isCancelled = order.status === "cancelled";

                  return (
                    <RevealOnScroll key={order.orderId} delay={index * 60}>
                      <div className="account-order-card">
                        <div className="account-order-top">
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <span style={{ fontWeight: 700 }}>{order.orderId}</span>
                            <span
                              style={{
                                fontSize: "0.72rem",
                                fontWeight: 600,
                                padding: "2px 9px",
                                borderRadius: 999,
                                background: order.paymentStatus === "paid" ? "#E8F5E9" : "#FFF3E0",
                                color: order.paymentStatus === "paid" ? "#2E7D32" : "#E65100"
                              }}
                            >
                              {order.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
                            </span>
                          </div>
                          <span className="account-order-meta">{order.date}</span>
                        </div>

                        {isCancelled ? (
                          <div
                            style={{
                              margin: "10px 0",
                              padding: "6px 12px",
                              borderRadius: 10,
                              background: "#FDECEC",
                              color: "#B83B3B",
                              fontSize: "0.8rem",
                              fontWeight: 600,
                              display: "inline-block"
                            }}
                          >
                            Đơn hàng đã bị hủy
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                              gap: 6,
                              margin: "10px 0 12px"
                            }}
                          >
                            {ORDER_STEPS.map((step, stepIdx) => {
                              const isDone = stepIdx <= currentStepIndex;
                              return (
                                <div key={step.key} style={{ textAlign: "center" }}>
                                  <div
                                    style={{
                                      height: 5,
                                      borderRadius: 999,
                                      background: isDone ? "var(--accent)" : "rgba(120, 47, 19, 0.14)",
                                      marginBottom: 4
                                    }}
                                  />
                                  <span
                                    style={{
                                      fontSize: "0.7rem",
                                      fontWeight: isDone ? 700 : 500,
                                      color: isDone ? "var(--text-dark)" : "var(--text-muted)"
                                    }}
                                  >
                                    {step.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 8, overflowWrap: "anywhere" }}>
                          Hình thức: <strong>{order.deliveryMethod === "ship" ? "Giao tận nơi" : `Nhận tại ${order.pickupStore}`}</strong>
                        </p>

                        <div style={{ fontSize: "0.85rem", marginBottom: 10 }}>
                          {(order.items || []).map((item, i) => (
                            <div key={`${item.productId || item.name}-${i}`}>
                              - {item.quantity}x {item.name} {item.isDrink ? `(Size ${item.size})` : ""}
                            </div>
                          ))}
                        </div>

                        <div className="account-order-footer" style={{ flexWrap: "wrap", gap: 10 }}>
                          <span style={{ fontSize: "0.82rem", color: "#2E7D32", fontWeight: 600 }}>
                            +{order.earnedPoints} điểm tích lũy
                          </span>

                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ fontWeight: 700, fontSize: "1.05rem", whiteSpace: "nowrap" }}>
                              {(order.finalTotal || 0).toLocaleString("vi-VN")}đ
                            </span>
                            <button
                              type="button"
                              onClick={() => handleReorder(order)}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5,
                                padding: "6px 12px",
                                borderRadius: 999,
                                background: "var(--bg-sand)",
                                color: "var(--text-dark)",
                                fontSize: "0.8rem",
                                fontWeight: 600
                              }}
                            >
                              <RotateCcw size={13} /> Đặt lại
                            </button>
                          </div>
                        </div>
                      </div>
                    </RevealOnScroll>
                  );
                })}
              </div>
            )}
          </div>
        </RevealOnScroll>
      </div>

      {/* MODAL CẬP NHẬT HỒ SƠ & ĐỔI MẬT KHẨU */}
      {isProfileOpen &&
        createPortal(
          <div className="overlay-backdrop" onClick={() => setIsProfileOpen(false)}>
            <div
              className="modal-box"
              style={{ maxWidth: 480, maxHeight: "90vh", overflowY: "auto" }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                style={{
                  position: "absolute",
                  top: 18,
                  right: 18,
                  background: "var(--bg-sand)",
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <X size={18} />
              </button>

              <h2 style={{ fontSize: "1.75rem", marginBottom: 14 }}>Cài đặt tài khoản</h2>

              <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
                <button
                  type="button"
                  className={profileTab === "info" ? "btn-primary" : "btn-outline"}
                  style={{ flex: 1, justifyContent: "center", padding: "9px 12px", fontSize: "0.86rem" }}
                  onClick={() => {
                    setProfileTab("info");
                    setModalFeedback(null);
                  }}
                >
                  <User size={15} /> Hồ sơ &amp; Địa chỉ
                </button>
                <button
                  type="button"
                  className={profileTab === "password" ? "btn-primary" : "btn-outline"}
                  style={{ flex: 1, justifyContent: "center", padding: "9px 12px", fontSize: "0.86rem" }}
                  onClick={() => {
                    setProfileTab("password");
                    setModalFeedback(null);
                  }}
                >
                  <KeyRound size={15} /> Đổi mật khẩu
                </button>
              </div>

              {modalFeedback && (
                <div
                  style={{
                    background: modalFeedback.type === "success" ? "#E8F5E9" : "#FDECEC",
                    color: modalFeedback.type === "success" ? "#2E7D32" : "#B83B3B",
                    padding: "10px 14px",
                    borderRadius: 10,
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    marginBottom: 14
                  }}
                >
                  {modalFeedback.text}
                </div>
              )}

              {profileTab === "info" ? (
                <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Họ và tên *</label>
                    <input
                      type="text"
                      required
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Số điện thoại *</label>
                    <input
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 6 }}>
                      Địa chỉ giao hàng đã lưu ({addressesInput.length}/5)
                    </label>
                    {addressesInput.length === 0 ? (
                      <p style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>Chưa có địa chỉ nào được lưu.</p>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {addressesInput.map((addr, idx) => (
                          <div
                            key={`${addr}-${idx}`}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 10,
                              padding: "8px 12px",
                              borderRadius: 10,
                              background: "#fff",
                              border: "1px solid var(--border-light)",
                              fontSize: "0.84rem"
                            }}
                          >
                            <span style={{ overflowWrap: "anywhere" }}>{addr}</span>
                            <button
                              type="button"
                              title="Xóa địa chỉ này"
                              onClick={() =>
                                setAddressesInput((prev) => prev.filter((_, i) => i !== idx))
                              }
                              style={{ color: "#B83B3B", flexShrink: 0 }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary"
                    style={{ width: "100%", justifyContent: "center", marginTop: 6 }}
                  >
                    {saving ? "Đang lưu..." : "Lưu thông tin"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSavePassword} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Mật khẩu hiện tại *</label>
                    <input
                      type="password"
                      required
                      value={currentPw}
                      onChange={(e) => setCurrentPw(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Mật khẩu mới (tối thiểu 6 ký tự) *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Xác nhận mật khẩu mới *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary"
                    style={{ width: "100%", justifyContent: "center", marginTop: 6 }}
                  >
                    {saving ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
                  </button>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}