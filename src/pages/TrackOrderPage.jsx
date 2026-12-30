import { useState, useEffect, useCallback, useLayoutEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, PackageCheck, RefreshCw, Clock } from "lucide-react";
import { ordersApi } from "../services/api";
import RevealOnScroll from "../components/RevealOnScroll";

const ORDER_STEPS = [
  { key: "pending", label: "Chờ xác nhận" },
  { key: "preparing", label: "Đang pha chế" },
  { key: "delivering", label: "Đang giao" },
  { key: "completed", label: "Hoàn thành" }
];

const inputStyle = {
  width: "100%",
  minWidth: 0,
  padding: "12px 16px",
  borderRadius: 12,
  border: "1px solid var(--border-light)",
  background: "var(--bg-cream)",
  fontSize: "0.94rem"
};

function readRecentGuestOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem("chaooi_guest_orders") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState(() => searchParams.get("orderId") || "");
  const [phone, setPhone] = useState(() => searchParams.get("phone") || "");
  const [recentOrders] = useState(() => readRecentGuestOrders());

  const [order, setOrder] = useState(null);
  const [matchedList, setMatchedList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const subtitleRef = useRef(null);
  const [isSingleLine, setIsSingleLine] = useState(false);

  useLayoutEffect(() => {
    const el = subtitleRef.current;
    if (!el) return;

    const updateLineMode = () => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = Array.from(range.getClientRects()).filter((r) => r.width > 1);
      // Gộp các rect cùng 1 hàng (chênh lệch top < 4px)
      const lines = [];
      for (const rect of rects) {
        const last = lines[lines.length - 1];
        if (!last || Math.abs(rect.top - last.top) > 4) {
          lines.push({ top: rect.top });
        }
      }
      setIsSingleLine(lines.length <= 1);
    };

    updateLineMode();
    const ro = new ResizeObserver(updateLineMode);
    ro.observe(el);
    window.addEventListener("resize", updateLineMode);
    document.fonts?.ready?.then(updateLineMode);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateLineMode);
    };
  }, []);

  const runTrack = useCallback(async (targetId, targetPhone) => {
    setError("");
    if (!targetPhone.trim()) {
      setError("Vui lòng nhập số điện thoại đặt hàng!");
      return;
    }

    setLoading(true);
    try {
      const res = await ordersApi.track(targetId, targetPhone);
      if (res.order) {
        setOrder(res.order);
        setMatchedList([]);
      } else if (Array.isArray(res.orders)) {
        setOrder(res.orders.length === 1 ? res.orders[0] : null);
        setMatchedList(res.orders.length > 1 ? res.orders : []);
      }
    } catch (err) {
      setOrder(null);
      setMatchedList([]);
      setError(err.message || "Không tìm thấy đơn hàng!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initId = searchParams.get("orderId");
    const initPhone = searchParams.get("phone");
    if (initPhone) {
      runTrack(initId || "", initPhone);
    }
  }, [searchParams, runTrack]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runTrack(orderId, phone);
  };

  const handleQuickPick = (item) => {
    setOrderId(item.orderId);
    setPhone(item.phone);
    runTrack(item.orderId, item.phone);
  };

  const currentStepIndex = order
    ? ORDER_STEPS.findIndex((s) => s.key === (order.status || "pending"))
    : -1;

  return (
    <div className="container" style={{ paddingTop: "clamp(24px, 5vw, 44px)", paddingBottom: 80, maxWidth: 860 }}>
      <div className="menu-heading" style={{ textAlign: "center", marginBottom: 28 }}>
        <span className="menu-eyebrow">chao oi. Tracking</span>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)" }}>Tra cứu đơn hàng</h1>
        <p
          ref={subtitleRef}
          style={{
            color: "var(--text-muted)",
            marginTop: 8,
            width: "100%",
            fontSize: "clamp(0.88rem, 2.2vw, 0.98rem)",
            lineHeight: 1.55,
            textAlign: isSingleLine ? "center" : "justify",
            textAlignLast: isSingleLine ? "center" : "left"
          }}
        >
          Nhập số điện thoại đặt hàng (kèm mã đơn nếu nhớ) để theo dõi tiến trình pha chế &amp; giao hàng.
        </p>
      </div>

      {/* Đơn hàng gần đây lưu sẵn trên thiết bị (cuộn ngang trên mobile) */}
      {recentOrders.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <p
            style={{
              fontSize: "0.84rem",
              fontWeight: 600,
              color: "var(--text-muted)",
              marginBottom: 8,
              display: "flex",
              alignItems: "center",
              gap: 6
            }}
          >
            <Clock size={14} /> Đơn gần đây trên thiết bị này (bấm để xem nhanh):
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "nowrap",
              overflowX: "auto",
              gap: 8,
              paddingBottom: 4,
              WebkitOverflowScrolling: "touch"
            }}
          >
            {recentOrders.map((item) => (
              <button
                key={item.orderId}
                type="button"
                onClick={() => handleQuickPick(item)}
                style={{
                  flexShrink: 0,
                  padding: "7px 14px",
                  borderRadius: 999,
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  background: order?.orderId === item.orderId ? "var(--text-dark)" : "#fff",
                  color: order?.orderId === item.orderId ? "#fff" : "var(--text-dark)",
                  border: "1px solid var(--border-light)"
                }}
              >
                {item.orderId} • {Number(item.finalTotal || 0).toLocaleString("vi-VN")}đ
              </button>
            ))}
          </div>
        </div>
      )}

      <RevealOnScroll>
        <form
          onSubmit={handleSubmit}
          style={{
            background: "#fff",
            borderRadius: 24,
            padding: "clamp(18px, 4vw, 28px)",
            border: "1px solid var(--border-light)",
            boxShadow: "var(--shadow-soft)",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
            gap: 12,
            alignItems: "end"
          }}
        >
          <div style={{ minWidth: 0 }}>
            <label
              htmlFor="track-phone"
              style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}
            >
              Số điện thoại *
            </label>
            <input
              id="track-phone"
              type="tel"
              placeholder="VD: 0901234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <label
              htmlFor="track-order-id"
              style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}
            >
              Mã đơn hàng (nếu nhớ)
            </label>
            <input
              id="track-order-id"
              type="text"
              placeholder="VD: ORD-123456"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{ justifyContent: "center", width: "100%", padding: "13px 20px", alignSelf: "end" }}
          >
            <Search size={17} /> {loading ? "Đang tìm..." : "Tra cứu"}
          </button>
        </form>
      </RevealOnScroll>

      {error && (
        <div style={{ background: "#FDECEC", color: "#B83B3B", padding: "12px 16px", borderRadius: 14, marginTop: 20, fontWeight: 500 }}>
          {error}
        </div>
      )}

      {matchedList.length > 0 && (
        <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 10 }}>
          <p style={{ fontSize: "0.9rem", fontWeight: 600 }}>
            Tìm thấy {matchedList.length} đơn hàng gần đây, bấm vào đơn muốn xem:
          </p>
          {matchedList.map((o) => (
            <button
              key={o.orderId}
              type="button"
              onClick={() => {
                setOrderId(o.orderId);
                setOrder(o);
                setMatchedList([]);
              }}
              style={{
                textAlign: "left",
                background: "#fff",
                borderRadius: 16,
                padding: "14px 18px",
                border: "1px solid var(--border-light)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8
              }}
            >
              <div>
                <strong>{o.orderId}</strong>
                <span style={{ color: "var(--text-muted)", fontSize: "0.84rem", marginLeft: 10 }}>{o.date}</span>
              </div>
              <strong style={{ color: "var(--accent)" }}>{o.finalTotal.toLocaleString("vi-VN")}đ</strong>
            </button>
          ))}
        </div>
      )}

      {order && (
        <RevealOnScroll>
          <div
            style={{
              background: "#fff",
              borderRadius: 24,
              padding: "clamp(18px, 4vw, 28px)",
              border: "1px solid var(--border-light)",
              marginTop: 24
            }}
          >
            {/* Hàng 1: Mã đơn bên trái, Làm mới bên phải */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                <PackageCheck size={20} color="var(--accent)" style={{ flexShrink: 0 }} />
                <strong style={{ fontSize: "1.15rem" }}>{order.orderId}</strong>
              </div>

              <button
                type="button"
                onClick={() => runTrack(order.orderId, phone)}
                disabled={loading}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: "0.84rem",
                  color: "var(--accent)",
                  fontWeight: 600,
                  flexShrink: 0
                }}
              >
                <RefreshCw size={14} /> Làm mới
              </button>
            </div>

            {/* Hàng 2: Badge thanh toán + Thời gian đặt */}
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
              <span
                style={{
                  fontSize: "0.74rem",
                  fontWeight: 600,
                  padding: "3px 10px",
                  borderRadius: 999,
                  background: order.paymentStatus === "paid" ? "#E8F5E9" : "#FFF3E0",
                  color: order.paymentStatus === "paid" ? "#2E7D32" : "#E65100"
                }}
              >
                {order.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
              </span>
              <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                {order.date} • <strong>{order.customerName}</strong>
              </span>
            </div>

            {order.status === "cancelled" ? (
              <div style={{ padding: "8px 14px", borderRadius: 12, background: "#FDECEC", color: "#B83B3B", fontSize: "0.86rem", fontWeight: 600, display: "inline-block", marginBottom: 16 }}>
                Đơn hàng đã bị hủy
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6, marginBottom: 18 }}>
                {ORDER_STEPS.map((step, idx) => {
                  const isDone = idx <= currentStepIndex;
                  return (
                    <div key={step.key} style={{ textAlign: "center" }}>
                      <div
                        style={{
                          height: 6,
                          borderRadius: 999,
                          background: isDone ? "var(--accent)" : "rgba(120, 47, 19, 0.14)",
                          marginBottom: 5
                        }}
                      />
                      <span style={{ fontSize: "clamp(0.68rem, 2vw, 0.78rem)", fontWeight: isDone ? 700 : 500, color: isDone ? "var(--text-dark)" : "var(--text-muted)" }}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <p style={{ fontSize: "0.9rem", marginBottom: 12, overflowWrap: "anywhere" }}>
              <strong>Hình thức:</strong>{" "}
              {order.deliveryMethod === "ship"
                ? order.address
                  ? `Giao đến ${order.address}`
                  : "Giao hàng tận nơi"
                : `Nhận tại ${order.pickupStore}`}
            </p>

            <div style={{ background: "var(--bg-cream)", borderRadius: 14, padding: 14, marginBottom: 14, fontSize: "0.88rem" }}>
              {order.items.map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "4px 0" }}>
                  <span>{item.quantity}x {item.name} {item.isDrink ? `(Size ${item.size})` : ""}</span>
                  <span style={{ fontWeight: 600, flexShrink: 0 }}>
                    {(item.unitPrice * item.quantity).toLocaleString("vi-VN")}đ
                  </span>
                </div>
              ))}
            </div>

            {/* Diễn giải tiền trước tổng thanh toán */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: 10 }}>
              {typeof order.subtotal === "number" && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Tạm tính</span>
                  <span>{order.subtotal.toLocaleString("vi-VN")}đ</span>
                </div>
              )}
              {typeof order.shippingFee === "number" && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Phí giao hàng</span>
                  <span>{order.shippingFee === 0 ? "Miễn phí" : `${order.shippingFee.toLocaleString("vi-VN")}đ`}</span>
                </div>
              )}
              {order.discount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "#2E7D32", fontWeight: 600 }}>
                  <span>Giảm giá Voucher</span>
                  <span>-{order.discount.toLocaleString("vi-VN")}đ</span>
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "1.1rem", fontWeight: 700, paddingTop: 10, borderTop: "1px solid var(--border-light)" }}>
              <span>Tổng thanh toán</span>
              <span style={{ color: "var(--accent)" }}>{order.finalTotal.toLocaleString("vi-VN")}đ</span>
            </div>
          </div>
        </RevealOnScroll>
      )}
    </div>
  );
}