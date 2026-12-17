import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus, Check } from "lucide-react";
import { products, toppingsList } from "../data/products";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import RevealOnScroll from "../components/RevealOnScroll";

const milkChoices = [
  { id: "oatside", name: "Sữa Oatside", surcharge: 0 },
  { id: "fresh", name: "Sữa Tươi", surcharge: 0 },
  { id: "meiji", name: "Sữa Meiji", surcharge: 5000 },
  { id: "bear", name: "Sữa Gấu", surcharge: 5000 }
];

export default function ProductDetailPage({ onQuickAdd }) {
  const { id } = useParams();
  const { addToCart } = useCart();

  const product = products.find((p) => p.id === id);
  const posterExtension = product?.id === "mk-01" || product?.id === "tr-02" ? "JPG" : "png";
  const posterImage = product ? `/images/posters/${product.id}.${posterExtension}` : "";

  const [size, setSize] = useState("M");
  const [selectedMatchaId, setSelectedMatchaId] = useState(product?.matchaVariants?.[0]?.id ?? "");
  const [selectedMilkId, setSelectedMilkId] = useState("oatside");
  const [sugar, setSugar] = useState("100%");
  const [ice, setIce] = useState("100%");
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <h2>Không tìm thấy món này!</h2>
        <Link to="/menu" className="btn-primary" style={{ marginTop: 16 }}>
          Quay lại Thực đơn
        </Link>
      </div>
    );
  }

  const isDrink = product.isDrink !== false;
  const hasSizeL = product.priceL !== null && product.priceL !== undefined;

  const toggleTopping = (topping) => {
    setSelectedToppings((prev) =>
      prev.some((t) => t.id === topping.id)
        ? prev.filter((t) => t.id !== topping.id)
        : [...prev, topping]
    );
  };

  const selectedMatcha = product.matchaVariants?.find((variant) => variant.id === selectedMatchaId);
  const selectedMilk = product.milkOptions ? milkChoices.find((milk) => milk.id === selectedMilkId) : null;
  const basePrice = selectedMatcha
    ? (size === "L" ? selectedMatcha.priceL : selectedMatcha.priceM)
    : (size === "L" && hasSizeL ? product.priceL : product.priceM);
  const toppingTotal = selectedToppings.reduce((sum, t) => sum + t.price, 0);
  const unitPrice = basePrice + toppingTotal + (selectedMilk?.surcharge ?? 0);
  const totalPrice = unitPrice * quantity;

  // Gợi ý 4 món cùng danh mục
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAdd = () => {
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
  };

  return (
    <div className="container" style={{ paddingTop: 36 }}>
      <Link
        to="/menu"
        style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--text-muted)", marginBottom: 24, fontSize: "0.92rem" }}
      >
        <ArrowLeft size={17} /> Quay lại Thực đơn
      </Link>

      {/* Khung chi tiết 2 cột */}
      <RevealOnScroll>
      <div className="product-detail-panel">
        {isDrink ? (
          <div className="product-gallery">
            <div className="product-detail-image-stage">
              <img
                src={posterImage}
                alt={product.name}
                className="product-detail-image"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = product.image;
                }}
              />
              <button className="product-gallery-arrow previous" type="button" aria-label="Ảnh trước" disabled>
                <ChevronLeft size={20} />
              </button>
              <button className="product-gallery-arrow next" type="button" aria-label="Ảnh tiếp theo" disabled>
                <ChevronRight size={20} />
              </button>
              <span className="product-gallery-count">1 / 1</span>
            </div>
            <div className="product-gallery-thumbnails" aria-label="Ảnh sản phẩm">
              <button className="product-gallery-thumbnail active" type="button" aria-label={`Xem ảnh ${product.name}`} aria-current="true">
                <img
                  src={posterImage}
                  alt=""
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = product.image;
                  }}
                />
              </button>
            </div>
          </div>
        ) : (
          <div className="product-dessert-image-stage">
            <img src={product.image} alt={product.name} className="product-dessert-image" />
          </div>
        )}

        <div className="product-detail-content">
          <span className="product-en">{product.category} • {product.enName}</span>
          <h1 style={{ fontSize: "2.8rem", margin: "4px 0 12px" }}>{product.name}</h1>
          <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>{product.description}</p>

          {isDrink && (
            <>
              {product.matchaVariants && (
                <div style={{ marginBottom: 20 }}>
                  <h4 style={{ fontSize: "0.92rem", marginBottom: 8 }}>Chọn loại Matcha</h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {product.matchaVariants.map((variant) => (
                      <button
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
                <div style={{ marginBottom: 20 }}>
                  <h4 style={{ fontSize: "0.92rem", marginBottom: 8 }}>Chọn loại sữa</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                    {milkChoices.map((milk) => (
                      <button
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

              <div style={{ marginBottom: 20 }}>
                <h4 style={{ fontSize: "0.92rem", marginBottom: 8 }}>Kích cỡ</h4>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    className={`btn-outline order-option ${size === "M" ? "active" : ""}`}
                    onClick={() => setSize("M")}
                  >
                    Size M • {(selectedMatcha?.priceM ?? product.priceM).toLocaleString("vi-VN")}đ
                  </button>
                  {hasSizeL && (
                    <button
                      className={`btn-outline order-option ${size === "L" ? "active" : ""}`}
                      onClick={() => setSize("L")}
                    >
                      Size L • {(selectedMatcha?.priceL ?? product.priceL).toLocaleString("vi-VN")}đ
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
                <div>
                  <h4 style={{ fontSize: "0.92rem", marginBottom: 8 }}>Mức đường</h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {["0%", "50%", "70%", "100%"].map((lvl) => (
                      <button
                        key={lvl}
                        className={`btn-outline order-option ${sugar === lvl ? "active" : ""}`}
                        onClick={() => setSugar(lvl)}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: "0.92rem", marginBottom: 8 }}>Mức đá</h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {["Không đá", "Ít đá", "100%"].map((lvl) => (
                      <button
                        key={lvl}
                        className={`btn-outline order-option ${ice === lvl ? "active" : ""}`}
                        onClick={() => setIce(lvl)}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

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

          {/* Nút đặt hàng */}
          <div style={{ display: "flex", gap: 16, alignItems: "center", paddingTop: 20, borderTop: "1px solid var(--border-light)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, background: "var(--bg-sand)", padding: "10px 16px", borderRadius: 999 }}>
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}><Minus size={16} /></button>
              <span style={{ fontWeight: 700 }}>{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)}><Plus size={16} /></button>
            </div>

            <button className="btn-primary" style={{ flex: 1, justifyContent: "center", padding: "14px 24px" }} onClick={handleAdd}>
              Thêm vào giỏ hàng • {totalPrice.toLocaleString("vi-VN")}đ
            </button>
          </div>
        </div>
      </div>
      </RevealOnScroll>

      {/* Món gợi ý cùng nhóm */}
      {relatedProducts.length > 0 && (
        <div style={{ marginTop: 64 }}>
          <h2 style={{ fontSize: "2.2rem", marginBottom: 24 }}>Có thể bạn cũng thích</h2>
          <div className="product-grid">
            {relatedProducts.map((item, index) => (
              <RevealOnScroll key={item.id} delay={index * 70}>
                <ProductCard product={item} onQuickAdd={onQuickAdd} />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}