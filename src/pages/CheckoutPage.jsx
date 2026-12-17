import { useState } from "react";
import { Link } from "react-router-dom";
import { Truck, Store, CheckCircle2, Ticket } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { stores } from "../data/stores";
import RevealOnScroll from "../components/RevealOnScroll";

export default function CheckoutPage() {
  const { cart, subtotal, clearCart } = useCart();
  const { currentUser, placeOrder } = useAuth();

  const [deliveryMethod, setDeliveryMethod] = useState("ship"); // "ship" hoặc "pickup"
  const [customerName, setCustomerName] = useState(currentUser?.name || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [address, setAddress] = useState("");
  const [pickupStore, setPickupStore] = useState(stores[0].name);
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [selectedVoucherCode, setSelectedVoucherCode] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  // Lọc các voucher chưa dùng của user (nếu đã đăng nhập)
  const availableVouchers = currentUser ? currentUser.vouchers.filter((v) => !v.isUsed) : [];
  const activeVoucher = availableVouchers.find((v) => v.code === selectedVoucherCode);

  const shippingFee = deliveryMethod === "ship" ? 15000 : 0;
  const discount = activeVoucher ? activeVoucher.discountAmount : 0;
  const finalTotal = Math.max(0, subtotal + shippingFee - discount);

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    if (!customerName || !phone || (deliveryMethod === "ship" && !address)) {
      alert("Vui lòng điền đầy đủ thông tin người nhận và địa chỉ giao hàng!");
      return;
    }

    const orderRecord = placeOrder(
      {
        customerName,
        phone,
        deliveryMethod,
        address: deliveryMethod === "ship" ? address : pickupStore,
        pickupStore,
        note,
        paymentMethod,
        items: cart,
        subtotal,
        shippingFee,
        discount,
        finalTotal
      },
      selectedVoucherCode || null
    );

    clearCart();
    setCompletedOrder(orderRecord);
  };

  // Màn hình đặt hàng thành công
  if (completedOrder) {
    return (
      <div className="container" style={{ padding: "64px 24px", maxWidth: 600 }}>
        <RevealOnScroll>
        <div style={{ background: "#fff", borderRadius: 32, padding: 44, textAlign: "center", border: "1px solid var(--border-light)", boxShadow: "var(--shadow-soft)" }}>
          <CheckCircle2 size={60} color="#2E7D32" style={{ margin: "0 auto 16px" }} />
          <h1 style={{ fontSize: "2.5rem", marginBottom: 8 }}>Đặt hàng thành công!</h1>
          <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>
            Mã đơn hàng của bạn là <strong>{completedOrder.orderId}</strong>. Barista của chao oi. đang chuẩn bị món cho bạn!
          </p>

          <div style={{ background: "var(--bg-cream)", padding: 20, borderRadius: 18, textAlign: "left", marginBottom: 28, fontSize: "0.9rem" }}>
            <p style={{ marginBottom: 6 }}><strong>Người nhận:</strong> {completedOrder.customerName} ({completedOrder.phone})</p>
            <p style={{ marginBottom: 6 }}><strong>Hình thức:</strong> {completedOrder.deliveryMethod === "ship" ? `Giao đến: ${completedOrder.address}` : `Nhận tại: ${completedOrder.pickupStore}`}</p>
            <p style={{ marginBottom: 6 }}><strong>Tổng thanh toán:</strong> {completedOrder.finalTotal.toLocaleString("vi-VN")}đ</p>
            {currentUser && (
              <p style={{ color: "#2E7D32", fontWeight: 600, marginTop: 8 }}>
                🎉 Bạn được cộng thêm +{completedOrder.earnedPoints} điểm thưởng!
              </p>
            )}
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <Link to="/menu" className="btn-outline">Tiếp tục đặt món</Link>
            {currentUser && <Link to="/account" className="btn-primary">Xem lịch sử đơn</Link>}
          </div>
        </div>
        </RevealOnScroll>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <h2 style={{ fontSize: "2.2rem", marginBottom: 12 }}>Giỏ hàng của bạn đang trống</h2>
        <Link to="/menu" className="btn-primary">Quay lại Thực đơn chọn món</Link>
      </div>
    );
  }

  const inputStyle = {
    width: "100%",
    padding: "12px 16px",
    borderRadius: 12,
    border: "1px solid var(--border-light)",
    background: "var(--bg-cream)",
    fontSize: "0.92rem",
    marginBottom: 14
  };

  return (
    <div className="container" style={{ paddingTop: 44 }}>
      <h1 style={{ fontSize: "2.8rem", marginBottom: 28 }}>Thanh toán đơn hàng</h1>

      <form onSubmit={handleSubmitOrder} style={{ display: "grid", gridTemplateColumns: "1.2fr 0.9fr", gap: 36, alignItems: "start" }}>
        {/* Cột trái: Thông tin giao nhận */}
        <RevealOnScroll>
        <div style={{ background: "#fff", borderRadius: 28, padding: 32, border: "1px solid var(--border-light)" }}>
          <h3 style={{ fontSize: "1.5rem", marginBottom: 16 }}>1. Hình thức nhận hàng</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
            <button
              type="button"
              onClick={() => setDeliveryMethod("ship")}
              style={{
                padding: 16,
                borderRadius: 16,
                border: deliveryMethod === "ship" ? "2px solid var(--text-dark)" : "1px solid var(--border-light)",
                background: deliveryMethod === "ship" ? "var(--bg-sand)" : "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                fontWeight: 600
              }}
            >
              <Truck size={18} /> Giao hàng tận nơi
            </button>

            <button
              type="button"
              onClick={() => setDeliveryMethod("pickup")}
              style={{
                padding: 16,
                borderRadius: 16,
                border: deliveryMethod === "pickup" ? "2px solid var(--text-dark)" : "1px solid var(--border-light)",
                background: deliveryMethod === "pickup" ? "var(--bg-sand)" : "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                fontWeight: 600
              }}
            >
              <Store size={18} /> Đến lấy tại quán
            </button>
          </div>

          <h3 style={{ fontSize: "1.5rem", marginBottom: 16 }}>2. Thông tin người nhận</h3>
          <input
            type="text"
            placeholder="Họ và tên người nhận *"
            style={inputStyle}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />
          <input
            type="tel"
            placeholder="Số điện thoại liên hệ *"
            style={inputStyle}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          {deliveryMethod === "ship" ? (
            <input
              type="text"
              placeholder="Địa chỉ giao hàng chi tiết (Số nhà, đường, phường/quận) *"
              style={inputStyle}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          ) : (
            <select
              style={inputStyle}
              value={pickupStore}
              onChange={(e) => setPickupStore(e.target.value)}
            >
              {stores.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name} ({s.address})
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            placeholder="Ghi chú cho quán (VD: Giao giờ hành chính, để bảo vệ...)"
            style={inputStyle}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <h3 style={{ fontSize: "1.5rem", marginTop: 10, marginBottom: 14 }}>3. Phương thức thanh toán</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 10, padding: 14, borderRadius: 14, border: "1px solid var(--border-light)", cursor: "pointer" }}>
              <input type="radio" name="payment" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
              <span>Thanh toán tiền mặt khi nhận hàng (COD)</span>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 10, padding: 14, borderRadius: 14, border: "1px solid var(--border-light)", cursor: "pointer" }}>
              <input type="radio" name="payment" checked={paymentMethod === "banking"} onChange={() => setPaymentMethod("banking")} />
              <span>Chuyển khoản ngân hàng / Quét mã VietQR</span>
            </label>
          </div>
        </div>
        </RevealOnScroll>

        {/* Cột phải: Tóm tắt đơn & Áp dụng Voucher */}
        <RevealOnScroll delay={100}>
        <div style={{ background: "#fff", borderRadius: 28, padding: 32, border: "1px solid var(--border-light)" }}>
          <h3 style={{ fontSize: "1.5rem", marginBottom: 18 }}>Đơn hàng của bạn ({cart.length} món)</h3>

          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20, maxHeight: 260, overflowY: "auto" }}>
            {cart.map((item) => (
              <div key={item.cartItemId} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                <div>
                  <span style={{ fontWeight: 600 }}>{item.quantity}x {item.name}</span>
                  {item.isDrink && (
                    <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      {item.matchaType && `${item.matchaType} • `}{item.milkType && `${item.milkType} • `}Size {item.size} • {item.sugar} đường • {item.ice} đá
                    </p>
                  )}
                </div>
                <span style={{ fontWeight: 600 }}>{(item.unitPrice * item.quantity).toLocaleString("vi-VN")}đ</span>
              </div>
            ))}
          </div>

          {/* Chọn Voucher từ ví thành viên */}
          {availableVouchers.length > 0 && (
            <div style={{ marginBottom: 20, paddingTop: 16, borderTop: "1px solid var(--border-light)" }}>
              <label style={{ fontSize: "0.88rem", fontWeight: 600, display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <Ticket size={16} color="var(--accent)" /> Áp dụng mã ưu đãi của bạn
              </label>
              <select
                style={{ ...inputStyle, marginBottom: 0 }}
                value={selectedVoucherCode}
                onChange={(e) => setSelectedVoucherCode(e.target.value)}
              >
                <option value="">-- Không sử dụng mã --</option>
                {availableVouchers.map((v) => (
                  <option key={v.code} value={v.code}>
                    {v.code} - {v.title} (-{v.discountAmount.toLocaleString("vi-VN")}đ)
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Tính tiền chi tiết */}
          <div style={{ paddingTop: 16, borderTop: "1px solid var(--border-light)", display: "flex", flexDirection: "column", gap: 10, fontSize: "0.94rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Tạm tính</span>
              <span>{subtotal.toLocaleString("vi-VN")}đ</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Phí giao hàng</span>
              <span>{shippingFee === 0 ? "Miễn phí" : `${shippingFee.toLocaleString("vi-VN")}đ`}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", color: "#2E7D32", fontWeight: 600 }}>
                <span>Giảm giá Voucher</span>
                <span>-{discount.toLocaleString("vi-VN")}đ</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.25rem", fontWeight: 700, paddingTop: 12, borderTop: "1px solid var(--border-light)" }}>
              <span>Tổng cộng</span>
              <span style={{ color: "var(--accent)" }}>{finalTotal.toLocaleString("vi-VN")}đ</span>
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: 24, padding: "14px 24px" }}>
            Hoàn tất đặt hàng
          </button>
        </div>
        </RevealOnScroll>
      </form>
    </div>
  );
}