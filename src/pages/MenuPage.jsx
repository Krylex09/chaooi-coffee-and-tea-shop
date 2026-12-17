import { useState } from "react";
import { Search } from "lucide-react";
import { products, categories } from "../data/products";
import ProductCard from "../components/ProductCard";
import RevealOnScroll from "../components/RevealOnScroll";

export default function MenuPage({ onQuickAdd }) {
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [searchQuery, setSearchQuery] = useState("");

  // Lọc món theo danh mục và từ khóa tìm kiếm
  const filteredProducts = products.filter((item) => {
    const matchCategory = selectedCategory === "Tất cả" || item.category === selectedCategory;
    const matchSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.enName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="container menu-page">
      <div className="menu-heading">
        <span className="menu-eyebrow">Thực đơn chao oi.</span>
        <h1>Hôm nay uống gì?</h1>
      </div>

      {/* Thanh tìm kiếm + Bộ lọc danh mục */}
      <div className="menu-controls">
        {/* Ô tìm kiếm */}
        <div className="menu-search">
          <Search
            size={18}
            color="var(--text-muted)"
            className="menu-search-icon"
          />
          <input
            type="text"
            placeholder="Tìm cà phê muối, matcha, croissant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="menu-search-input"
          />
        </div>

        {/* Các nút danh mục dạng viên thuốc */}
        <div className="menu-categories">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`btn-outline ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Hiển thị danh sách sản phẩm */}
      {filteredProducts.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
          Không tìm thấy món phù hợp với từ khóa "{searchQuery}".
        </div>
      ) : (
        <div className="menu-products-panel">
          <div className="product-grid">
            {filteredProducts.map((item, index) => (
                <RevealOnScroll
                key={`${selectedCategory}-${searchQuery}-${item.id}`}
                delay={Math.min((index % 5) * 55, 220)}
    >
              <ProductCard key={item.id} product={item} onQuickAdd={onQuickAdd} />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}