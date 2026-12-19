import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Sparkles, MapPin, Coffee, Star } from "lucide-react";
import { products } from "../data/products";
import { blogs } from "../data/blogs";
import ProductCard from "../components/ProductCard";
import RevealOnScroll from "../components/RevealOnScroll";

const HERO_AUTOPLAY_MS = 5000;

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

function toVerticalBlogImage(blog) {
  const explicitVertical = blog.heroImage || blog.verticalImage;
  if (explicitVertical) return explicitVertical;

  const base = blog.image || "";
  if (!base) return "";
  if (/\s*\(1\)(\.[^.]+)$/.test(base)) {
    return base.replace(/\s*\(1\)(\.[^.]+)$/, "(2)$1");
  }
  return base.replace(/(\.[^.]+)$/, "(2)$1");
}

export default function HomePage({ onQuickAdd }) {
  // Lấy 4 món Best Seller nổi bật nhất cho Trang chủ
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  // Hero trang chủ chỉ dùng ảnh dọc (2), đồng bộ 1-1 với danh sách blogs
  const heroSlides = useMemo(() => {
    const sortedBlogs = [...blogs].sort((a, b) => parseBlogDate(b.date) - parseBlogDate(a.date));
    return sortedBlogs
      .map((blog) => ({
        id: blog.id,
        title: blog.title,
        src: encodeURI(toVerticalBlogImage(blog))
      }))
      .filter((slide) => Boolean(slide.src));
  }, []);

  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [manualTick, setManualTick] = useState(0);

  const safeIndex = heroSlides.length > 0 ? activeHeroSlide % heroSlides.length : 0;
  const currentSlide = heroSlides[safeIndex];

  useEffect(() => {
    if (heroSlides.length <= 1 || isHeroPaused) return;

    const timerId = window.setInterval(() => {
      setActiveHeroSlide((current) => (current + 1) % heroSlides.length);
    }, HERO_AUTOPLAY_MS);

    return () => window.clearInterval(timerId);
  }, [heroSlides.length, isHeroPaused, manualTick]);

  const changeHeroSlide = (direction) => {
    if (heroSlides.length === 0) return;
    setActiveHeroSlide((current) => (current + direction + heroSlides.length) % heroSlides.length);
    setManualTick((tick) => tick + 1);
  };

  const selectHeroSlide = (index) => {
    setActiveHeroSlide(index);
    setManualTick((tick) => tick + 1);
  };

  return (
    <div>
      {/* 1. Hero Section chuẩn Beanro */}
      <section className="container home-hero-section">
        <RevealOnScroll>
          <div className="home-hero">
            <div className="home-hero-copy">
              <span className="home-hero-kicker">
                <Sparkles size={15} /> Nhâm nhi mỗi ngày cùng chao oi.
              </span>

              <h1>Chút cà phê đậm đà <span>&amp; trà thanh mát cho ngày thêm chill</span></h1>

              <p>
                Từ ly Cà Phê Muối béo bùi, Matcha đánh chổi thủ công đến những chiếc bánh Croissant nướng mới mỗi sáng — sẵn sàng phục vụ tại quán hoặc giao tận tay bạn.
              </p>

              <div className="home-hero-actions">
                <Link to="/menu" className="btn-primary">
                  Khám phá Thực đơn <ArrowRight size={17} />
                </Link>
                <Link to="/rewards" className="btn-outline">
                  Tích điểm đổi quà
                </Link>
              </div>
            </div>

            {currentSlide && (
              <div
                className="home-hero-visual"
                onMouseEnter={() => setIsHeroPaused(true)}
                onMouseLeave={() => setIsHeroPaused(false)}
                onFocusCapture={() => setIsHeroPaused(true)}
                onBlurCapture={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setIsHeroPaused(false);
                  }
                }}
              >
                <div className="home-hero-image-frame">
                  <Link
                    to={`/blog/${currentSlide.id}`}
                    className="home-hero-image-link"
                    aria-label={`Đọc bài viết: ${currentSlide.title}`}
                    style={{ display: "block", width: "100%", height: "100%" }}
                  >
                    <img
                      key={currentSlide.id}
                      src={currentSlide.src}
                      alt={currentSlide.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  </Link>

                  {heroSlides.length > 1 && (
                    <>
                      <button
                        className="home-hero-carousel-arrow previous"
                        type="button"
                        aria-label="Xem ảnh trước"
                        onClick={() => changeHeroSlide(-1)}
                      >
                        <ArrowLeft size={19} />
                      </button>
                      <button
                        className="home-hero-carousel-arrow next"
                        type="button"
                        aria-label="Xem ảnh tiếp theo"
                        onClick={() => changeHeroSlide(1)}
                      >
                        <ArrowRight size={19} />
                      </button>
                    </>
                  )}
                </div>

                {heroSlides.length > 1 && (
                  <div className="home-hero-carousel-dots" role="group" aria-label="Chọn ảnh trang chủ">
                    {heroSlides.map((slide, index) => (
                      <button
                        key={slide.id}
                        type="button"
                        className={`home-hero-carousel-dot ${safeIndex === index ? "active" : ""}`}
                        aria-label={`Xem bài viết: ${slide.title}`}
                        aria-current={safeIndex === index ? "true" : undefined}
                        onClick={() => selectHeroSlide(index)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </RevealOnScroll>
      </section>

      {/* 2. Món Best Seller */}
      <section className="container home-section-pad">
        <div className="home-section-header">
          <div>
            <span className="product-en">Được yêu thích nhất</span>
            <h2>Signature tại chao oi.</h2>
          </div>
          <Link to="/menu" className="btn-outline home-section-cta">
            Xem tất cả 44 món &rarr;
          </Link>
        </div>

        <div className="product-grid">
          {bestSellers.map((item, index) => (
            <RevealOnScroll key={item.id} delay={index * 70}>
              <ProductCard product={item} onQuickAdd={onQuickAdd} />
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 3. Banner Câu chuyện & Không gian */}
      <section className="container home-section-pad">
        <RevealOnScroll>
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
        <div className="home-reviews-heading container">
          <div>
            <span className="product-en">Lời thương gửi chao oi.</span>
            <h2>Những khoảnh khắc cà phê đáng nhớ</h2>
          </div>
        </div>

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
      </section>

      {/* 5. Góc Tin tức (Blog Preview) — chỉ dùng ảnh ngang (1) */}
      <section className="container home-section-pad">
        <div className="home-section-header">
          <div>
            <span className="product-en">Chuyện nhà chao oi.</span>
            <h2>Tin tức &amp; Workshop</h2>
          </div>
          <Link to="/blog" className="btn-outline home-section-cta">Đọc thêm bài viết</Link>
        </div>

        <div className="home-blog-grid">
          {[...blogs]
            .sort((a, b) => parseBlogDate(b.date) - parseBlogDate(a.date))
            .slice(0, 3)
            .map((blog, index) => (
              <RevealOnScroll key={blog.id} delay={index * 70}>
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