import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Truck, Store, CheckCircle2, Ticket, MapPin, Copy, Check, PackageSearch } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { stores } from "../data/stores";
import RevealOnScroll from "../components/RevealOnScroll";
import { formatVND, getVoucherMinOrder } from "../utils/pricing";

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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [copied, setCopied] = useState(false);

  const savedAddresses = useMemo(() => {
    if (!currentUser || !Array.isArray(currentUser.savedAddresses)) return [];

    const merged = [];
    for (const addr of currentUser.savedAddresses) {
      const clean = (addr || "").trim();
      if (clean && !merged.some((x) => x.toLowerCase() === clean.toLowerCase())) {
        merged.push(clean);
      }
    }
    return merged.slice(0, 5);
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.name || "");
      setPhone((prev) => prev || currentUser.phone || "");
    }
  }, [currentUser]);

  useEffect(() => {
    if (deliveryMethod === "ship" && savedAddresses.length > 0) {
      setAddress((prev) => (prev.trim() ? prev : savedAddresses[0]));
    }
  }, [deliveryMethod, savedAddresses]);

  const availableVouchers = currentUser
    ? (currentUser.vouchers || []).filter((v) => !v.isUsed)
    : [];
  const safeSubtotal = Number(subtotal) || 0;
  const activeVoucher = availableVouchers.find(
    (v) => v.code === selectedVoucherCode && safeSubtotal >= getVoucherMinOrder(v)
  );

  const shippingFee = deliveryMethod === "ship" ? 15000 : 0;
  const discount = activeVoucher ? Number(activeVoucher.discountAmount) || 0 : 0;
  const finalTotal = Math.max(0, safeSubtotal + shippingFee - discount);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!customerName.trim() || !phone.trim() || (deliveryMethod === "ship" && !address.trim())) {
      setSubmitError("Vui lòng điền đầy đủ thông tin người nhận và địa chỉ giao hàng!");
      return;
    }

    setIsSubmitting(true);
    try {
      const orderRecord = await placeOrder(
        {
          customerName: customerName.trim(),
          phone: phone.trim(),
          deliveryMethod,
          address: deliveryMethod === "ship" ? address.trim() : pickupStore,
          pickupStore,
          note: note.trim(),
          paymentMethod,
          items: cart
        },
        activeVoucher ? activeVoucher.code : null
      );

      try {
        const saved = JSON.parse(localStorage.getItem("chaooi_guest_orders") || "[]");
        const nextList = [
          {
            orderId: orderRecord.orderId,
            phone: orderRecord.phone,
            finalTotal: Number(orderRecord.finalTotal) || 0,
            date: orderRecord.date
          },
          ...saved.filter((o) => o.orderId !== orderRecord.orderId)
        ].slice(0, 5);
        localStorage.setItem("chaooi_guest_orders", JSON.stringify(nextList));
      } catch {
        // Bỏ qua nếu trình duyệt chặn storage
      }

      clearCart();
      setCompletedOrder(orderRecord);
    } catch (err) {
      setSubmitError(err.message || "Không thể đặt hàng, vui lòng thử lại!");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (completedOrder) {
    const bankId = import.meta.env.VITE_VIETQR_BANK || "MB";
    const accountNo = import.meta.env.VITE_VIETQR_ACCOUNT || "0123456789";
    const accountName = import.meta.env.VITE_VIETQR_NAME || "CHAO OI COFFEE";
    const safeOrderTotal = Number(completedOrder.finalTotal) || 0;

    const qrUrl =
      completedOrder.paymentMethod === "banking"
        ? `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${safeOrderTotal}&addInfo=${encodeURIComponent(completedOrder.orderId)}&accountName=${encodeURIComponent(accountName)}`
        : null;

    return (
      <div className="container checkout-page" style={{ maxWidth: 600 }}>
        <RevealOnScroll>
          <div className="checkout-card" style={{ textAlign: "center", boxShadow: "var(--shadow-soft)" }}>
            <CheckCircle2 size={60} color="#2E7D32" style={{ margin: "0 auto 16px" }} />
            <h1 style={{ fontSize: "2.5rem", marginBottom: 8 }}>Đặt hàng thành công!</h1>
            <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>
              Mã đơn hàng của bạn là <strong>{completedOrder.orderId}</strong>{" "}
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(completedOrder.orderId);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "3px 10px",
                  borderRadius: 999,
                  background: "var(--bg-sand)",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  color: "var(--text-dark)",
                  marginLeft: 4
                }}
              >
                {copied ? <Check size={13} color="#2E7D32" /> : <Copy size={13} />}
                {copied ? "Đã chép" : "Sao chép"}
              </button>
              . Barista của chao oi. đang chuẩn bị món cho bạn!
            </p>

            <div style={{ background: "var(--bg-cream)", padding: 20, borderRadius: 18, textAlign: "left", marginBottom: 28, fontSize: "0.9rem" }}>
              <p style={{ marginBottom: 6 }}><strong>Người nhận:</strong> {completedOrder.customerName} ({completedOrder.phone})</p>
              <p style={{ marginBottom: 6 }}><strong>Hình thức:</strong> {completedOrder.deliveryMethod === "ship" ? `Giao đến: ${completedOrder.address}` : `Nhận tại: ${completedOrder.pickupStore}`}</p>
              <p style={{ marginBottom: 6 }}><strong>Tổng thanh toán:</strong> {formatVND(safeOrderTotal)}</p>
              {currentUser && (
                <p style={{ color: "#2E7D32", fontWeight: 600, marginTop: 8 }}>
                  Bạn được cộng thêm +{Number(completedOrder.earnedPoints) || 0} điểm thưởng!
                </p>
              )}
            </div>

            {qrUrl && (
              <div style={{ background: "#fffaf1", border: "1px dashed var(--accent)", borderRadius: 18, padding: 18, marginBottom: 24 }}>
                <p style={{ fontWeight: 700, marginBottom: 6, color: "var(--text-dark)" }}>
                  Quét mã VietQR để thanh toán
                </p>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 12 }}>
                  Số tiền và nội dung <strong>{completedOrder.orderId}</strong> đã được điền sẵn.
                </p>
                <img
                  src={qrUrl}
                  alt={`Mã VietQR thanh toán đơn ${completedOrder.orderId}`}
                  style={{ width: 220, maxWidth: "100%", borderRadius: 12, margin: "0 auto", display: "block" }}
                />
              </div>
            )}

            <div className="checkout-success-actions">
              <Link to="/menu" className="btn-outline">Tiếp tục đặt món</Link>
              <Link
                to={`/track-order?orderId=${encodeURIComponent(completedOrder.orderId)}&phone=${encodeURIComponent(completedOrder.phone)}`}
                className="btn-primary"
              >
                <PackageSearch size={17} /> Theo dõi đơn này
              </Link>
              {currentUser && <Link to="/account" className="btn-outline">Xem lịch sử đơn</Link>}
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
    marginBottom: 14,
    minWidth: 0
  };

  return (
    <div className="container checkout-page">
      <h1 className="checkout-title">Thanh toán đơn hàng</h1>

      <form onSubmit={handleSubmitOrder} className="checkout-form">
        {/* Cột trái: Thông tin giao nhận */}
        <RevealOnScroll>
          <div className="checkout-card">
            <h3 style={{ fontSize: "1.5rem", marginBottom: 16 }}>1. Hình thức nhận hàng</h3>
            <div className="checkout-delivery-grid">
              <button
                type="button"
                onClick={() => setDeliveryMethod("ship")}
                className={`checkout-delivery-btn ${deliveryMethod === "ship" ? "is-active" : ""}`}
              >
                <Truck size={18} />
                <span>Giao hàng tận nơi</span>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod("pickup")}
                className={`checkout-delivery-btn ${deliveryMethod === "pickup" ? "is-active" : ""}`}
              >
                <Store size={18} />
                <span>Đến lấy tại quán</span>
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
              <div style={{ marginBottom: 14 }}>
                <input
                  type="text"
                  placeholder="Địa chỉ giao hàng chi tiết (Số nhà, đường, phường/quận) *"
                  style={{ ...inputStyle, marginBottom: savedAddresses.length > 0 ? 8 : 0 }}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />

                {savedAddresses.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {savedAddresses.map((savedAddr) => {
                      const isSelected =
                        address.trim().toLowerCase() === savedAddr.toLowerCase();
                      return (
                        <button
                          key={savedAddr}
                          type="button"
                          className={`btn-outline ${isSelected ? "active" : ""}`}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            fontSize: "0.82rem",
                            padding: "6px 12px",
                            whiteSpace: "normal",
                            textAlign: "left"
                          }}
                          onClick={() => setAddress(savedAddr)}
                        >
                          <MapPin size={14} style={{ flexShrink: 0 }} />
                          <span>{savedAddr}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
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
              <label className="checkout-payment-option">
                <input type="radio" name="payment" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
                <span>Thanh toán tiền mặt khi nhận hàng (COD)</span>
              </label>
              <label className="checkout-payment-option">
                <input type="radio" name="payment" checked={paymentMethod === "banking"} onChange={() => setPaymentMethod("banking")} />
                <span>Chuyển khoản ngân hàng / Quét mã VietQR</span>
              </label>
            </div>
          </div>
        </RevealOnScroll>

        {/* Cột phải: Tóm tắt đơn & Áp dụng Voucher */}
        <RevealOnScroll delay={100}>
          <div className="checkout-card">
            <h3 style={{ fontSize: "1.5rem", marginBottom: 18 }}>Đơn hàng của bạn ({cart.length} món)</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20, maxHeight: 260, overflowY: "auto" }}>
              {cart.map((item) => {
                const lineTotal = (Number(item.unitPrice) || 0) * (Number(item.quantity) || 0);
                return (
                  <div key={item.cartItemId} className="checkout-item-row">
                    <div style={{ minWidth: 0 }}>
                      <span style={{ fontWeight: 600 }}>{item.quantity}x {item.name}</span>
                      {item.isDrink && (
                        <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                          {item.matchaType && `${item.matchaType} • `}{item.milkType && `${item.milkType} • `}Size {item.size} • {item.sugar} đường • {item.ice} đá
                        </p>
                      )}
                    </div>
                    <span style={{ fontWeight: 600, flexShrink: 0 }}>{formatVND(lineTotal)}</span>
                  </div>
                );
              })}
            </div>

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
                  {availableVouchers.map((v) => {
                    const minOrder = getVoucherMinOrder(v);
                    const isEligible = safeSubtotal >= minOrder;
                    const voucherDiscount = Number(v.discountAmount) || 0;
                    return (
                      <option key={v.code} value={v.code} disabled={!isEligible}>
                        {v.code} - {v.title} (-{formatVND(voucherDiscount)})
                        {!isEligible ? ` (Đơn từ ${formatVND(minOrder)})` : ""}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            <div style={{ paddingTop: 16, borderTop: "1px solid var(--border-light)", display: "flex", flexDirection: "column", gap: 10, fontSize: "0.94rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>Tạm tính</span>
                <span>{formatVND(safeSubtotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>Phí giao hàng</span>
                <span>{shippingFee === 0 ? "Miễn phí" : formatVND(shippingFee)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "#2E7D32", fontWeight: 600 }}>
                  <span>Giảm giá Voucher</span>
                  <span>-{formatVND(discount)}</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.25rem", fontWeight: 700, paddingTop: 12, borderTop: "1px solid var(--border-light)" }}>
                <span>Tổng cộng</span>
                <span style={{ color: "var(--accent)" }}>{formatVND(finalTotal)}</span>
              </div>
            </div>

            {submitError && (
              <div style={{ background: "#FDECEC", color: "#B83B3B", padding: "10px 14px", borderRadius: 10, fontSize: "0.86rem", marginTop: 16 }}>
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
              style={{ width: "100%", justifyContent: "center", marginTop: 24, padding: "14px 24px" }}
            >
              {isSubmitting ? "Đang gửi đơn hàng..." : "Hoàn tất đặt hàng"}
            </button>
          </div>
        </RevealOnScroll>
      </form>
    </div>
  );
}