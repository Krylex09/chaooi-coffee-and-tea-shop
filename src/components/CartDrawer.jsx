import { useNavigate } from "react-router-dom";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatVND } from "../utils/pricing";

export default function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, subtotal } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate("/checkout");
  };

  return (
    <div className="drawer-backdrop" onClick={() => setIsCartOpen(false)}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header Giỏ hàng */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 16, borderBottom: "1px solid var(--border-light)" }}>
          <h3 style={{ fontSize: "1.6rem", display: "flex", alignItems: "center", gap: 10 }}>
            <ShoppingBag size={22} /> Giỏ hàng của bạn
          </h3>
          <button
            onClick={() => setIsCartOpen(false)}
            style={{ background: "var(--bg-sand)", width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Danh sách món */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 0", display: "flex", flexDirection: "column", gap: 14 }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", marginTop: 60, color: "var(--text-muted)" }}>
              <p style={{ marginBottom: 16 }}>Giỏ hàng đang trống trơn nè!</p>
              <button
                className="btn-primary"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate("/menu");
                }}
              >
                Khám phá thực đơn
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const lineTotal = (Number(item.unitPrice) || 0) * (Number(item.quantity) || 0);
              return (
                <div
                  key={item.cartItemId}
                  style={{ background: "#fff", padding: 14, borderRadius: 16, display: "flex", gap: 12, border: "1px solid var(--border-light)" }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: 64, height: 64, borderRadius: 12, objectFit: "cover" }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <h4 style={{ fontSize: "0.95rem" }}>{item.name}</h4>
                      <button onClick={() => removeFromCart(item.cartItemId)} style={{ color: "#B85C5C" }}>
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {item.isDrink && (
                      <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 2 }}>
                        {item.matchaType && `${item.matchaType} • `}{item.milkType && `${item.milkType} • `}Size {item.size} • {item.sugar} đường • {item.ice} đá
                        {item.toppings?.length > 0 && ` • +${item.toppings.map((t) => t.name || t).join(", ")}`}
                      </p>
                    )}

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
                      <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--accent)" }}>
                        {formatVND(lineTotal)}
                      </span>

                      <div style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--bg-sand)", padding: "4px 10px", borderRadius: 999 }}>
                        <button onClick={() => updateQuantity(item.cartItemId, -1)}><Minus size={13} /></button>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.cartItemId, 1)}><Plus size={13} /></button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Giỏ hàng */}
        {cart.length > 0 && (
          <div style={{ paddingTop: 16, borderTop: "1px solid var(--border-light)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <span style={{ color: "var(--text-muted)" }}>Tạm tính</span>
              <span style={{ fontSize: "1.2rem", fontWeight: 700 }}>
                {formatVND(subtotal)}
              </span>
            </div>
            <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={handleCheckout}>
              Tiến hành đặt hàng
            </button>
          </div>
        )}
      </div>
    </div>
  );
}