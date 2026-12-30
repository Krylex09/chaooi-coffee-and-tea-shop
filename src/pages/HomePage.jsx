import { useMemo, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MapPin, Coffee, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { useMenu } from "../context/MenuContext";
import { blogs } from "../data/blogs";
import ProductCard from "../components/ProductCard";
import RevealOnScroll from "../components/RevealOnScroll";

const HERO_SPLASH_IMAGE = "/images/products/home.png";
const HERO_BEAN_IMAGE = "/images/homepages/bean.png";

const COFFEE_BEANS = [
  { id: "b1", top: "14%", left: "34%", size: 28, rot: -28, depth: 18, delay: "0s" },
  { id: "b2", top: "22%", left: "69%", size: 34, rot: 34, depth: -22, delay: "0.6s" },
  { id: "b3", top: "44%", left: "38%", size: 24, rot: 65, depth: 28, delay: "1.1s" },
  { id: "b4", top: "53%", left: "66%", size: 30, rot: -15, depth: -16, delay: "0.3s" },
  { id: "b5", top: "70%", left: "43%", size: 26, rot: 110, depth: 24, delay: "1.5s" },
  { id: "b6", top: "76%", left: "73%", size: 28, rot: -52, depth: -26, delay: "0.9s" },
  { id: "b7", top: "30%", left: "85%", size: 24, rot: 18, depth: 14, delay: "1.8s" },
  { id: "b8", top: "62%", left: "88%", size: 26, rot: -74, depth: -20, delay: "1.3s" },
  // Hạt phụ chỉ bật trên điện thoại để đỡ trống bên trái
  { id: "m-left-1", top: "43%", left: "6%", size: 24, rot: -32, depth: 14, delay: "0.4s", mobileOnly: true },
  { id: "m-left-2", top: "61%", left: "11%", size: 20, rot: 48, depth: -14, delay: "1.2s", mobileOnly: true },
];

const customerReviews = [
  { quote: "Hojicha kem muối béo mặn vừa vặn, quán lại mở nhạc êm, ngồi chill cuối tuần hết ý.", author: "Minh Anh" },
  { quote: "Cà phê phin dừa thơm rõ, đóng gói cẩn thận mà giao nhanh, nhận ly vẫn mát lạnh.", author: "Khánh Linh" },
  { quote: "Trà vải lài thanh mát kèm miếng matcha tiramisu mềm mịn, combo chạy deadline chuẩn bài.", author: "Gia Hân" },
  { quote: "Menu đa dạng từ trà sữa gạo đến cacao sữa chuối, món nào cũng chỉn chu từ vị đến hình thức.", author: "Quốc Bảo" },
  { quote: "Bánh xinh xỉu, ngọt thanh không ngán, ăn kèm ly cà phê mộc là đủ năng lượng cả buổi chiều.", author: "Thảo Vy" },
  { quote: "Quán ruột mới của hội mê trà thanh mát, không gian nhẹ nhàng mà giá quá ổn áp.", author: "Thanh Trúc" }
];

function parseBlogDate(dateStr = "") {
  const parts = dateStr.split(/[/-]/).map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  const [day, month, year] = parts;
  return new Date(year, month - 1, day).getTime();
}

function toHorizontalBlogImage(blog) {
  if (blog.image) return blog.image;
  const base = blog.heroImage || blog.verticalImage || "";
  if (!base) return "";
  return base.replace(/\s*\(2\)(\.[^.]+)$/, "(1)$1");
}

function ScallopOrderBadge({ featuredProduct, onQuickAdd }) {
  const badgePath =
    "M70 4 L81 15 L97 9 L103 25 L120 25 L120 42 L135 50 L129 66 L139 79 L126 90 L130 107 L114 112 L111 129 L95 127 L86 140 L70 132 L54 140 L45 127 L29 129 L26 112 L10 107 L14 90 L1 79 L11 66 L5 50 L20 42 L20 25 L37 25 L43 9 L59 15 Z";

  if (featuredProduct && onQuickAdd) {
    return (
      <button
        type="button"
        className="hero-order-badge"
        aria-label={`Đặt ngay ${featuredProduct.name}`}
        onClick={() => onQuickAdd(featuredProduct)}
      >
        <svg viewBox="0 0 140 140" aria-hidden="true">
          <path d={badgePath} fill="var(--accent)" />
        </svg>
        <span>
          Order
          <br />
          now
        </span>
      </button>
    );
  }

  return (
    <Link to="/menu" className="hero-order-badge" aria-label="Đặt món ngay">
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <path d={badgePath} fill="var(--accent)" />
      </svg>
      <span>
        Order
        <br />
        now
      </span>
    </Link>
  );
}

export default function HomePage({ onQuickAdd }) {
  const { products } = useMenu();
  const bestSellers = products.filter((p) => p.isBestSeller && p.isAvailable !== false);
  const featuredProduct =
    products.find((p) => p.id === "cf-06" && p.isAvailable !== false) ||
    bestSellers[0] ||
    products.find((p) => p.isAvailable !== false) ||
    products[0];

  const heroRef = useRef(null);
  const signatureTrackRef = useRef(null);

  const scrollSignature = (direction) => {
    const track = signatureTrackRef.current;
    if (!track) return;
    const step = Math.max(260, track.clientWidth * 0.78);
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        el.style.setProperty("--px", (nx * 2).toFixed(3));
        el.style.setProperty("--py", (ny * 2).toFixed(3));
      });
    };

    const onLeave = () => {
      cancelAnimationFrame(rafId);
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const latestBlogs = useMemo(
    () => [...blogs].sort((a, b) => parseBlogDate(b.date) - parseBlogDate(a.date)).slice(0, 3),
    []
  );

  return (
    <div>
      {/* 1. Hero Splash tràn full màn hình */}
      <section className="home-hero-section is-full-bleed">
        <div className="hero-splash" ref={heroRef}>
          {/* Dải dây uốn lượn + chấm bi mờ kiểu poster */}
          <svg
            className="hero-splash-ribbon"
            viewBox="0 0 1440 760"
            fill="none"
            aria-hidden="true"
            preserveAspectRatio="none"
          >
            <defs>
              <pattern
                id="chaooi-hero-dots"
                width="26"
                height="26"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="3" cy="3" r="1.25" fill="rgba(120, 47, 19, 0.14)" />
              </pattern>
            </defs>
            <rect width="1440" height="760" fill="url(#chaooi-hero-dots)" opacity="0.55" />
            <path
              d="M-60 665 C 210 535, 360 725, 610 570 C 865 415, 1080 650, 1500 320"
              stroke="rgba(166, 75, 39, 0.28)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M-40 165 C 240 280, 430 70, 740 165 C 1020 250, 1210 110, 1510 195"
              stroke="rgba(120, 47, 19, 0.14)"
              strokeWidth="1.6"
              strokeDasharray="6 10"
              strokeLinecap="round"
            />
          </svg>

          {/* Lớp chữ nền 2 tầng kiểu poster */}
          <div className="hero-splash-backdrop" aria-hidden="true">
            <div className="hero-splash-top-row">
              <span className="hero-splash-kicker">A Bold Little</span>
              <span className="hero-splash-brand">chao oi. Coffee</span>
            </div>
            <div className="hero-splash-wordmark">
              <span className="hero-splash-sub">Wonderland</span>
            </div>
          </div>

          {/* Hạt cà phê thật (bean.png) bay quanh + parallax */}
          <div className="hero-splash-beans" aria-hidden="true">
            {COFFEE_BEANS.map((bean) => (
              <span
                key={bean.id}
                className={`hero-coffee-bean hero-coffee-bean--${bean.id}${bean.mobileOnly ? " hero-coffee-bean--mobile-only" : ""}`}
                style={{
                  top: bean.top,
                  left: bean.left,
                  width: `${bean.size}px`,
                  height: `${bean.size}px`,
                  "--rot": `${bean.rot}deg`,
                  "--depth": `${bean.depth}px`,
                  "--delay": bean.delay,
                }}
              >
                <img src={HERO_BEAN_IMAGE} alt="" loading="eager" decoding="async" />
              </span>
            ))}
          </div>

          <div className="hero-splash-drink-wrap">
            <img
              src={HERO_SPLASH_IMAGE}
              alt="Ly thức uống tung tóe chao oi."
              className="hero-splash-drink"
              loading="eager"
              decoding="async"
            />
          </div>

          <ScallopOrderBadge featuredProduct={featuredProduct} onQuickAdd={onQuickAdd} />

          <div className="hero-splash-caption-wrap">
            <div className="hero-splash-caption">
              <Link to="/menu" className="btn-primary">
                Khám phá Thực đơn <ArrowUpRight size={17} />
              </Link>
              <div className="hero-splash-rating">
                <span>★ 4.9</span>
                <span>·</span>
                <span>chao oi. Signature</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Món Best Seller */}
      <section className="container home-section-pad">
        <RevealOnScroll variant="heading">
          <div className="home-section-header">
            <div>
              <span className="product-en">Được yêu thích nhất</span>
              <h2>Signature tại chao oi.</h2>
            </div>
            <Link to="/menu" className="btn-outline home-section-cta">
              Xem tất cả {products.length} món <ArrowRight size={15} style={{ display: "inline", verticalAlign: "-2px" }} />
            </Link>
          </div>
        </RevealOnScroll>

        <div className="signature-slider-wrap">
          <button
            type="button"
            className="signature-nav-btn prev"
            aria-label="Xem món Signature trước"
            onClick={() => scrollSignature(-1)}
          >
            <ChevronLeft size={20} />
          </button>

          <div className="signature-track" ref={signatureTrackRef}>
            {bestSellers.map((item, index) => (
              <RevealOnScroll
                key={item.id}
                variant="card"
                delay={Math.min(index, 5) * 70}
                className="signature-slide"
              >
                <ProductCard product={item} onQuickAdd={onQuickAdd} />
              </RevealOnScroll>
            ))}
          </div>

          <button
            type="button"
            className="signature-nav-btn next"
            aria-label="Xem món Signature tiếp theo"
            onClick={() => scrollSignature(1)}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </section>

      {/* 3. Banner Câu chuyện & Không gian */}
      <section className="container home-section-pad">
        <RevealOnScroll variant="media">
          <div className="home-story-banner">
            <img
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&q=80"
              alt="Không gian quán chao oi"
              className="home-story-image"
            />
            <div className="home-story-content">
              <span className="product-en">Về chúng tôi</span>
              <h2>Một góc nhỏ bình yên giữa nhịp sống vội.</h2>
              <p>
                Tại chao oi., mỗi thức uống đều được cân chỉnh tỷ lệ đường, đá và nguyên liệu tươi theo khẩu vị riêng của bạn. Ghé thăm các chi nhánh của chúng tôi hoặc đặt giao hàng nhanh trong 30 phút.
              </p>
              <div className="home-story-meta">
                <div>
                  <Coffee size={20} color="var(--accent)" />
                  <span>100% Hạt rang mộc</span>
                </div>
                <div>
                  <MapPin size={20} color="var(--accent)" />
                  <span>3 Chi nhánh TP.HCM</span>
                </div>
              </div>
              <Link to="/stores" className="btn-primary">
                Tìm cửa hàng gần bạn
              </Link>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* 4. Lời yêu thương từ khách hàng */}
      <section className="home-reviews-section" aria-label="Cảm nhận của khách hàng">
        <RevealOnScroll variant="heading">
          <div className="home-reviews-heading container">
            <div>
              <span className="product-en">Lời thương gửi chao oi.</span>
              <h2>Những khoảnh khắc cà phê đáng nhớ</h2>
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll variant="fade-up" delay={60}>
          <div className="review-marquee" role="region" aria-label="Đánh giá của khách hàng">
            <div className="review-marquee-track">
              {[...customerReviews, ...customerReviews].map((review, index) => (
                <article className="review-card" key={`${review.author}-${index}`} aria-hidden={index >= customerReviews.length}>
                  <div className="review-stars" aria-label="5 trên 5 sao">
                    {Array.from({ length: 5 }, (_, starIndex) => <Star key={starIndex} size={19} fill="currentColor" />)}
                  </div>
                  <blockquote>“{review.quote}”</blockquote>
                  <p className="review-author">— {review.author}</p>
                </article>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* 5. Góc Tin tức (Blog Preview) — chỉ dùng ảnh ngang (1) */}
      <section className="container home-section-pad">
        <RevealOnScroll variant="heading">
          <div className="home-section-header">
            <div>
              <span className="product-en">Chuyện nhà chao oi.</span>
              <h2>Tin tức &amp; Workshop</h2>
            </div>
            <Link to="/blog" className="btn-outline home-section-cta">Đọc thêm bài viết</Link>
          </div>
        </RevealOnScroll>

        <div className="home-blog-grid">
          {latestBlogs.map((blog, index) => (
            <RevealOnScroll key={blog.id} variant="card" delay={index * 90}>
              <Link to={`/blog/${blog.id}`} className="home-blog-card">
                <img
                  src={encodeURI(toHorizontalBlogImage(blog))}
                  alt={blog.title}
                  className="home-blog-image"
                />
                <div className="home-blog-body">
                  <span className="home-blog-meta">
                    {blog.category} • {blog.date}
                  </span>
                  <h3>{blog.title}</h3>
                  <p>{blog.summary}</p>
                </div>
              </Link>
            </RevealOnScroll>
          ))}
        </div>
      </section>
    </div>
  );
}