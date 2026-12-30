import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus, Check } from "lucide-react";
import { useMenu } from "../context/MenuContext";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import RevealOnScroll from "../components/RevealOnScroll";
import {
  MILK_CHOICES,
  SUGAR_OPTIONS,
  ICE_OPTIONS,
  formatVND,
  toggleToppingItem,
  calculateDrinkUnitPrice
} from "../utils/pricing";

const POSTER_EXTENSIONS = ["png", "jpg"];

function findPosterInFolder(folder, productId) {
  return new Promise((resolve) => {
    let index = 0;

    const tryNext = () => {
      if (index >= POSTER_EXTENSIONS.length) {
        resolve(null);
        return;
      }
      const src = `/images/posters/${folder}/${productId}.${POSTER_EXTENSIONS[index++]}`;
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = tryNext;
      img.src = src;
    };

    tryNext();
  });
}

export default function ProductDetailPage({ onQuickAdd }) {
  const { products, toppings: toppingsList } = useMenu();
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const product = products.find((p) => p.id === id);

  const [galleryImages, setGalleryImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [size, setSize] = useState("M");
  const [selectedMatchaId, setSelectedMatchaId] = useState(product?.matchaVariants?.[0]?.id ?? "");
  const [selectedMilkId, setSelectedMilkId] = useState("oatside");
  const [sugar, setSugar] = useState("100%");
  const [ice, setIce] = useState("100%");
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);

  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate("/menu");
    }
  };

  // Dò ảnh mới (posters/2) trước, ảnh cũ (posters/1) sau theo đúng đuôi thực tế
  useEffect(() => {
    if (!product) {
      setGalleryImages([]);
      return;
    }

    let cancelled = false;

    Promise.all([
      findPosterInFolder("2", product.id),
      findPosterInFolder("1", product.id)
    ]).then(([poster2, poster1]) => {
      if (cancelled) return;
      const resolved = [...new Set([poster2, poster1].filter(Boolean))];
      setGalleryImages(resolved.length > 0 ? resolved : [product.image]);
      setActiveImageIndex(0);
    });

    setSelectedMatchaId(product.matchaVariants?.[0]?.id ?? "");
    setSelectedMilkId("oatside");
    setSize("M");
    setSugar("100%");
    setIce("100%");
    setSelectedToppings([]);
    setQuantity(1);

    return () => {
      cancelled = true;
    };
  }, [id, product]);

  if (!product) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <h2>Không tìm thấy món này!</h2>
        <button type="button" onClick={handleBack} className="btn-primary" style={{ marginTop: 16 }}>
          Quay lại
        </button>
      </div>
    );
  }

  const isUnavailable = product.isAvailable === false;
  const isDrink = product.isDrink !== false;
  const hasSizeL = product.priceL !== null && product.priceL !== undefined;
  const displayImages = galleryImages.length > 0 ? galleryImages : [product.image];
  const currentImage = displayImages[activeImageIndex] ?? product.image;

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % displayImages.length);
  };

  const selectedMatcha = product.matchaVariants?.find((variant) => variant.id === selectedMatchaId);
  const selectedMilk = product.milkOptions
    ? MILK_CHOICES.find((milk) => milk.id === selectedMilkId)
    : null;

  const unitPrice = calculateDrinkUnitPrice({
    product,
    size,
    selectedMatcha,
    selectedMilk,
    selectedToppings
  });
  const totalPrice = unitPrice * quantity;

  // Gợi ý 4 món cùng danh mục
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAdd = () => {
    if (isUnavailable) return;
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
      <button
        type="button"
        onClick={handleBack}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          color: "var(--text-muted)",
          marginBottom: 24,
          fontSize: "0.92rem",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0
        }}
      >
        <ArrowLeft size={17} /> Quay lại
      </button>

      {/* Khung chi tiết 2 cột */}
      <RevealOnScroll>
        <div className="product-detail-panel">
          {isDrink ? (
            <div className="product-gallery">
              <div className="product-detail-image-stage">
                <img
                  src={currentImage}
                  alt={`${product.name} - ảnh ${activeImageIndex + 1}`}
                  className="product-detail-image"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = product.image;
                  }}
                />
                {displayImages.length > 1 && (
                  <>
                    <button
                      className="product-gallery-arrow previous"
                      type="button"
                      aria-label="Ảnh trước"
                      onClick={handlePrevImage}
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      className="product-gallery-arrow next"
                      type="button"
                      aria-label="Ảnh tiếp theo"
                      onClick={handleNextImage}
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
                <span className="product-gallery-count">
                  {activeImageIndex + 1} / {displayImages.length}
                </span>
              </div>
              <div className="product-gallery-thumbnails" aria-label="Ảnh sản phẩm">
                {displayImages.map((imgSrc, index) => (
                  <button
                    key={imgSrc}
                    className={`product-gallery-thumbnail ${index === activeImageIndex ? "active" : ""}`}
                    type="button"
                    aria-label={`Xem ảnh ${index + 1} của ${product.name}`}
                    aria-current={index === activeImageIndex ? "true" : "false"}
                    onClick={() => setActiveImageIndex(index)}
                  >
                    <img
                      src={imgSrc}
                      alt=""
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = product.image;
                      }}
                    />
                  </button>
                ))}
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
                          type="button"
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
                      {MILK_CHOICES.map((milk) => (
                        <button
                          key={milk.id}
                          type="button"
                          className={`btn-outline order-option ${selectedMilkId === milk.id ? "active" : ""}`}
                          onClick={() => setSelectedMilkId(milk.id)}
                        >
                          {milk.name}{milk.surcharge > 0 ? ` • +${formatVND(milk.surcharge)}` : " • Miễn phí"}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ marginBottom: 20 }}>
                  <h4 style={{ fontSize: "0.92rem", marginBottom: 8 }}>Kích cỡ</h4>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      type="button"
                      className={`btn-outline order-option ${size === "M" ? "active" : ""}`}
                      onClick={() => setSize("M")}
                    >
                      Size M • {formatVND(selectedMatcha?.priceM ?? product.priceM)}
                    </button>
                    {hasSizeL && (
                      <button
                        type="button"
                        className={`btn-outline order-option ${size === "L" ? "active" : ""}`}
                        onClick={() => setSize("L")}
                      >
                        Size L • {formatVND(selectedMatcha?.priceL ?? product.priceL)}
                      </button>
                    )}
                  </div>
                </div>

                <div className="order-options-grid-2col">
                  <div>
                    <h4 style={{ fontSize: "0.92rem", marginBottom: 8 }}>Mức đường</h4>
                    <div className="order-options-chips">
                      {SUGAR_OPTIONS.map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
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
                    <div className="order-options-chips">
                      {ICE_OPTIONS.map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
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
                          type="button"
                          onClick={() => setSelectedToppings((prev) => toggleToppingItem(prev, tp))}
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
            <div className="product-detail-actions">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, background: "var(--bg-sand)", padding: "10px 16px", borderRadius: 999 }}>
                <button type="button" disabled={isUnavailable} onClick={() => setQuantity((q) => Math.max(1, q - 1))}><Minus size={16} /></button>
                <span style={{ fontWeight: 700 }}>{quantity}</span>
                <button type="button" disabled={isUnavailable} onClick={() => setQuantity((q) => q + 1)}><Plus size={16} /></button>
              </div>

              <button type="button" className="btn-primary" disabled={isUnavailable} onClick={handleAdd}>
                {isUnavailable ? "Món hiện tạm hết hàng" : `Thêm vào giỏ hàng • ${formatVND(totalPrice)}`}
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