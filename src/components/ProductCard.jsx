import { Link } from "react-router-dom";
import { Plus, Star } from "lucide-react";
import { useCart } from "../context/CartContext";
import RevealOnScroll from "./RevealOnScroll";

export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart();
  const isAvailable = product.isAvailable !== false;
  const isPriority = index < 4;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable) return;

    addToCart(product, {
      size: product.isDrink ? "M" : "Standard",
      sugar: "100%",
      ice: "100%",
      toppings: [],
      quantity: 1
    });
  };

  return (
    <RevealOnScroll delay={(index % 4) * 50}>
      <article className={`product-card ${!isAvailable ? "is-sold-out" : ""}`}>
        <div className="product-rating">
          <Star size={13} fill="#F59E0B" color="#F59E0B" />
          <span>{product.rating || "4.9"}</span>
        </div>

        {product.isBestSeller && isAvailable && (
          <span className="tag-bestseller" style={{ zIndex: 2 }}>
            Best Seller
          </span>
        )}

        <Link to={`/product/${product.id}`} className="product-img-wrap">
          <img
            src={product.image}
            alt={product.name}
            loading={isPriority ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={isPriority ? "high" : "auto"}
            className="product-img"
          />
          {!isAvailable && (
            <span className="sold-out-badge">Tạm hết hàng</span>
          )}
        </Link>

        <div className="product-body">
          <Link to={`/product/${product.id}`} className="product-name">
            {product.name}
          </Link>
          <p className="product-en">{product.enName}</p>

          <div className="product-footer">
            <span className="product-price">
              {Number(product.priceM || 0).toLocaleString("vi-VN")}đ
            </span>

            <button
              type="button"
              className="add-btn"
              onClick={handleQuickAdd}
              disabled={!isAvailable}
              aria-label={isAvailable ? `Thêm ${product.name} vào giỏ` : `${product.name} tạm hết hàng`}
              title={isAvailable ? "Thêm nhanh vào giỏ" : "Tạm hết hàng"}
            >
              <Plus size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </article>
    </RevealOnScroll>
  );
}