import { useState, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useNavigationType } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useMenu } from "../context/MenuContext";
import ProductCard from "../components/ProductCard";
import RevealOnScroll from "../components/RevealOnScroll";

const ALL_CATEGORY = "Tất cả";
const PAGE_SIZE = 12;
const MENU_STATE_KEY = "chaooi_menu_state";

function readSavedMenuState() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(MENU_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

function clearSavedMenuState() {
  try {
    sessionStorage.removeItem(MENU_STATE_KEY);
  } catch {
    // Bỏ qua nếu trình duyệt chặn sessionStorage
  }
}

function getCurrentScrollY() {
  const lenis = window.__chaooiLenis;
  if (lenis && typeof lenis.animatedScroll === "number") {
    return Math.max(window.scrollY || 0, lenis.animatedScroll);
  }
  return window.scrollY || 0;
}

function jumpToYInstant(y) {
  const targetY = Math.max(0, Number(y) || 0);
  const html = document.documentElement;
  const prevBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";

  const lenis = window.__chaooiLenis;
  if (lenis) {
    lenis.stop();
    lenis.scrollTo(targetY, { immediate: true, force: true });
  }
  window.scrollTo({ top: targetY, behavior: "instant" });

  requestAnimationFrame(() => {
    html.style.scrollBehavior = prevBehavior;
    if (lenis) {
      lenis.scrollTo(targetY, { immediate: true, force: true });
      lenis.start();
    }
  });
}

export default function MenuPage({ onQuickAdd }) {
  const { products, categories } = useMenu();
  const navigationType = useNavigationType();
  const initialSavedRef = useRef(
    navigationType === "POP" ? readSavedMenuState() : null
  );
  const pendingRestoreRef = useRef(initialSavedRef.current);
  const skipNextPageResetRef = useRef(Boolean(initialSavedRef.current));
  const hasMountedRef = useRef(false);

  const [selectedCategory, setSelectedCategory] = useState(
    initialSavedRef.current?.selectedCategory || ALL_CATEGORY
  );
  const [searchQuery, setSearchQuery] = useState(
    typeof initialSavedRef.current?.searchQuery === "string"
      ? initialSavedRef.current.searchQuery
      : ""
  );
  const [currentPage, setCurrentPage] = useState(
    Number(initialSavedRef.current?.currentPage) > 0
      ? Number(initialSavedRef.current.currentPage)
      : 1
  );

  // Nếu vào /menu bằng PUSH/REPLACE (không phải Quay lại), xóa state cũ
  useEffect(() => {
    if (navigationType !== "POP") {
      clearSavedMenuState();
      pendingRestoreRef.current = null;
    }
  }, [navigationType]);

  // Lọc món theo danh mục và từ khóa tìm kiếm, đẩy món tạm hết xuống cuối
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((item) => {
        const matchCategory = selectedCategory === ALL_CATEGORY || item.category === selectedCategory;
        const matchSearch =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.enName.toLowerCase().includes(q);
        return matchCategory && matchSearch;
      })
      .sort((a, b) => Number(b.isAvailable !== false) - Number(a.isAvailable !== false));
  }, [products, selectedCategory, searchQuery]);

  const isAllCategory = selectedCategory === ALL_CATEGORY;
  const totalPages = isAllCategory ? Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE)) : 1;
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Chỉ reset về trang 1 khi người dùng đổi danh mục/từ khóa, không reset khi khôi phục POP
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (skipNextPageResetRef.current) {
      skipNextPageResetRef.current = false;
      return;
    }
    clearSavedMenuState();
    pendingRestoreRef.current = null;
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  const visibleProducts = useMemo(() => {
    if (!isAllCategory) return filteredProducts;
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, isAllCategory, safePage]);

  // Khôi phục vị trí cuộn tức thì khi đã render đúng trang/danh mục/từ khóa đã lưu
  useLayoutEffect(() => {
    const saved = pendingRestoreRef.current;
    if (!saved || typeof saved.scrollY !== "number") return;

    const targetPage = Number(saved.currentPage) > 0 ? Number(saved.currentPage) : 1;
    const targetCategory = saved.selectedCategory || ALL_CATEGORY;
    const targetSearch = typeof saved.searchQuery === "string" ? saved.searchQuery : "";

    if (
      safePage !== targetPage ||
      selectedCategory !== targetCategory ||
      searchQuery !== targetSearch
    ) {
      return;
    }

    pendingRestoreRef.current = null;
    clearSavedMenuState();

    requestAnimationFrame(() => {
      jumpToYInstant(saved.scrollY);
    });
  }, [visibleProducts, safePage, selectedCategory, searchQuery]);

  // Chỉ lưu state khi thực sự bấm vào link xem chi tiết sản phẩm (không lưu khi bấm nút phân trang)
  const handleProductPanelClickCapture = (event) => {
    const productLink = event.target?.closest?.('a[href*="/product/"]');
    if (!productLink) return;

    try {
      sessionStorage.setItem(
        MENU_STATE_KEY,
        JSON.stringify({
          selectedCategory,
          searchQuery,
          currentPage: safePage,
          scrollY: getCurrentScrollY()
        })
      );
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage
    }
  };

  // Chuyển trang 1..4 luôn nhảy thẳng về đầu danh sách món
  const goToPage = (page) => {
    const target = Math.min(Math.max(1, page), totalPages);
    clearSavedMenuState();
    pendingRestoreRef.current = null;
    setCurrentPage(target);

    requestAnimationFrame(() => {
      const panel = document.querySelector(".menu-products-panel");
      const headerOffset = 92;
      const targetY = panel
        ? Math.max(0, panel.getBoundingClientRect().top + window.scrollY - headerOffset)
        : 0;
      jumpToYInstant(targetY);
    });
  };

  return (
    <div className="container menu-page">
      <div className="menu-heading">
        <span className="menu-eyebrow">Thực đơn chao oi.</span>
        <h1>Hôm nay uống gì?</h1>
      </div>

      {/* Thanh tìm kiếm + Bộ lọc danh mục */}
      <div className="menu-controls">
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

        <div className="menu-categories">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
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
        <div className="menu-products-panel" onClickCapture={handleProductPanelClickCapture}>
          <div className="product-grid">
            {visibleProducts.map((item) => (
              <RevealOnScroll
                key={`${selectedCategory}-${searchQuery}-${safePage}-${item.id}`}
                delay={0}
                forceVisible={Boolean(pendingRestoreRef.current)}
              >
                <ProductCard product={item} onQuickAdd={onQuickAdd} />
              </RevealOnScroll>
            ))}
          </div>

          {isAllCategory && filteredProducts.length > PAGE_SIZE && (
            <nav className="menu-pagination" aria-label="Phân trang mục tất cả">
              <button
                type="button"
                className="menu-page-btn"
                disabled={safePage === 1}
                onClick={() => goToPage(safePage - 1)}
                aria-label="Trang trước"
              >
                <ChevronLeft size={16} />
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  className={`menu-page-btn ${safePage === page ? "active" : ""}`}
                  aria-current={safePage === page ? "page" : undefined}
                  onClick={() => goToPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                className="menu-page-btn"
                disabled={safePage === totalPages}
                onClick={() => goToPage(safePage + 1)}
                aria-label="Trang sau"
              >
                <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}