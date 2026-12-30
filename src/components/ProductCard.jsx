import { Link } from "react-router-dom";
import { Plus, Star } from "lucide-react";

export default function ProductCard({ product, onQuickAdd }) {
  const formatPrice = (price) => Number(price || 0).toLocaleString("vi-VN") + "đ";
  const isUnavailable = product.isAvailable === false;
  const ratings = [4.8, 4.9, 5.0];
  const ratingIndex =
    [...product.id].reduce((sum, character) => sum + character.charCodeAt(0), 0) % ratings.length;
  const rating = ratings[ratingIndex].toFixed(1);

  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} className="product-img-wrap">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
        />
      </Link>

      {product.isBestSeller && !isUnavailable && (
        <span className="tag-bestseller" style={{ zIndex: 2 }}>
          Best Seller
        </span>
      )}

      <span className="product-rating" aria-label={`Đánh giá ${rating} trên 5`}>
        {rating} <Star size={13} fill="currentColor" />
      </span>

      <div className="product-info">
        <Link to={`/product/${product.id}`} className="product-title-link">
          <h3 className="product-title">{product.name}</h3>
        </Link>

        <div className="product-bottom">
          <div className="product-prices">
            <span className="product-price">{formatPrice(product.priceM)}</span>
            {product.priceL && (
              <span className="product-price-large">/ {formatPrice(product.priceL)}</span>
            )}
          </div>

          <button
            type="button"
            className="btn-quick-add"
            disabled={isUnavailable}
            title="Chọn tùy chỉnh & thêm món vào giỏ"
            onClick={() => onQuickAdd(product)}
          >
            <span>{isUnavailable ? "Tạm hết" : "Thêm món"}</span>
            {!isUnavailable && <Plus size={16} strokeWidth={3} />}
          </button>
        </div>
      </div>
    </div>
  );
}