import { useEffect, useState } from "react";
import { X, Minus, Plus, Check } from "lucide-react";
import { toppingsList } from "../data/products";
import { useCart } from "../context/CartContext";

const milkChoices = [
  { id: "oatside", name: "Sữa Oatside", surcharge: 0 },
  { id: "fresh", name: "Sữa Tươi", surcharge: 0 },
  { id: "meiji", name: "Sữa Meiji", surcharge: 5000 },
  { id: "bear", name: "Sữa Gấu", surcharge: 5000 }
];

export default function ProductModal({ product, onClose }) {
  const { addToCart } = useCart();

  // Nếu là bánh (isDrink === false) thì ẩn tùy chọn đồ uống
  const isDrink = product.isDrink !== false;
  const hasSizeL = product.priceL !== null && product.priceL !== undefined;

  const [size, setSize] = useState("M");
  const [selectedMatchaId, setSelectedMatchaId] = useState(product.matchaVariants?.[0]?.id ?? "");
  const [selectedMilkId, setSelectedMilkId] = useState("oatside");
  const [sugar, setSugar] = useState("100%");
  const [ice, setIce] = useState("100%");
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.classList.add("modal-open");
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("modal-open");
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [onClose]);

  const toggleTopping = (topping) => {
    setSelectedToppings((prev) =>
      prev.some((t) => t.id === topping.id)
        ? prev.filter((t) => t.id !== topping.id)
        : [...prev, topping]
    );
  };

  // Tính đơn giá dựa trên Size + Topping
  const selectedMatcha = product.matchaVariants?.find((variant) => variant.id === selectedMatchaId);
  const selectedMilk = product.milkOptions ? milkChoices.find((milk) => milk.id === selectedMilkId) : null;
  const basePrice = selectedMatcha
    ? (size === "L" ? selectedMatcha.priceL : selectedMatcha.priceM)
    : (size === "L" && hasSizeL ? product.priceL : product.priceM);
  const toppingTotal = selectedToppings.reduce((sum, t) => sum + t.price, 0);
  const unitPrice = basePrice + toppingTotal + (selectedMilk?.surcharge ?? 0);
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    addToCart({
      id: product.id,
      name: product.name,
      image: product.image,
      matchaType: selectedMatcha?.name ?? null,
      milkType: selectedMilk?.name ?? null,
      isDrink,
      size: isDrink ? size : null,
      sugar: isDrink ? sugar : null,
      ice: isDrink ? ice : null,
      toppings: isDrink ? selectedToppings : [],
      unitPrice,
      quantity
    });
    onClose();
  };

  return (
    <div
      className="overlay-backdrop"
      onClick={onClose}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          style={{ position: "absolute", top: 20, right: 20, background: "var(--bg-sand)", width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <X size={18} />
        </button>

        {/* Thông tin món */}
        <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 20 }}>
          <img
            src={product.image}
            alt={product.name}
            className="product-modal-image"
          />
          <div>
            <span className="product-en">{product.enName}</span>
            <h3 style={{ fontSize: "1.5rem" }}>{product.name}</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 4 }}>
              {product.description}
            </p>
          </div>
        </div>

        {/* Các tùy chọn chỉ hiện với Đồ uống */}
        {isDrink && (
          <>
            {product.matchaVariants && (
              <div style={{ marginBottom: 18 }}>
                <h4 style={{ fontSize: "0.9rem", marginBottom: 8 }}>Chọn loại Matcha</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                  {product.matchaVariants.map((variant) => (
                    <button
                      type="button"
                      key={variant.id}
                      className={`btn-outline order-option ${selectedMatchaId === variant.id ? "active" : ""}`}
                      onClick={() => setSelectedMatchaId(variant.id)}
                    >
                      {variant.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.milkOptions && (
              <div style={{ marginBottom: 18 }}>
                <h4 style={{ fontSize: "0.9rem", marginBottom: 8 }}>Chọn loại sữa</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                  {milkChoices.map((milk) => (
                    <button
                      type="button"
                      key={milk.id}
                      className={`btn-outline order-option ${selectedMilkId === milk.id ? "active" : ""}`}
                      onClick={() => setSelectedMilkId(milk.id)}
                    >
                      {milk.name}{milk.surcharge > 0 ? ` • +${milk.surcharge.toLocaleString("vi-VN")}đ` : " • Miễn phí"}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chọn Size */}
            <div style={{ marginBottom: 18 }}>
              <h4 style={{ fontSize: "0.9rem", marginBottom: 8 }}>Kích cỡ (Size)</h4>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  className={`btn-outline order-option ${size === "M" ? "active" : ""}`}
                  onClick={() => setSize("M")}
                >
                  Size M • {(selectedMatcha?.priceM ?? product.priceM).toLocaleString("vi-VN")}đ
                </button>
                {hasSizeL && (
                  <button
                    type="button"
                    className={`btn-outline order-option ${size === "L" ? "active" : ""}`}
                    onClick={() => setSize("L")}
                  >
                    Size L • {(selectedMatcha?.priceL ?? product.priceL).toLocaleString("vi-VN")}đ
                  </button>
                )}
              </div>
            </div>

            {/* Mức Đường */}
            <div style={{ marginBottom: 18 }}>
              <h4 style={{ fontSize: "0.9rem", marginBottom: 8 }}>Mức đường</h4>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["0%", "30%", "50%", "70%", "100%"].map((lvl) => (
                  <button
                    type="button"
                    key={lvl}
                    className={`btn-outline order-option ${sugar === lvl ? "active" : ""}`}
                    onClick={() => setSugar(lvl)}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Mức Đá */}
            <div style={{ marginBottom: 18 }}>
              <h4 style={{ fontSize: "0.9rem", marginBottom: 8 }}>Mức đá</h4>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["Không đá", "Ít đá", "50%", "100%"].map((lvl) => (
                  <button
                    type="button"
                    key={lvl}
                    className={`btn-outline order-option ${ice === lvl ? "active" : ""}`}
                    onClick={() => setIce(lvl)}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Chọn Topping */}
            <div className="topping-picker">
              <div className="topping-picker-heading">
                <h4>Thêm Topping</h4>
                <span>{selectedToppings.length ? `Đã chọn ${selectedToppings.length}` : "Tùy chọn"}</span>
              </div>
              <div className="topping-options-grid">
                {toppingsList.map((tp) => {
                  const isChecked = selectedToppings.some((t) => t.id === tp.id);
                  return (
                    <button
                      type="button"
                      key={tp.id}
                      onClick={() => toggleTopping(tp)}
                      className={`topping-option ${isChecked ? "selected" : ""}`}
                      aria-pressed={isChecked}
                    >
                      <span className="topping-option-icon">
                        <img src={tp.image} alt={tp.name} />
                      </span>
                      <span className="topping-option-name">{tp.name}</span>
                      <span className="topping-option-price">
                        +{tp.price / 1000}k {isChecked && <Check size={13} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Thanh chọn số lượng & Nút thêm vào giỏ */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, paddingTop: 16, borderTop: "1px solid var(--border-light)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--bg-sand)", padding: "8px 14px", borderRadius: 999 }}>
            <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))}><Minus size={16} /></button>
            <span style={{ fontWeight: 700, minWidth: 20, textAlign: "center" }}>{quantity}</span>
            <button type="button" onClick={() => setQuantity((q) => q + 1)}><Plus size={16} /></button>
          </div>

          <button type="button" className="btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={handleConfirm}>
            Thêm vào giỏ • {totalPrice.toLocaleString("vi-VN")}đ
          </button>
        </div>
      </div>
    </div>
  );
}