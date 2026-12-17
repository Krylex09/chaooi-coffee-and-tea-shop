import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Sparkles, MapPin, Coffee } from "lucide-react";
import { products } from "../data/products";
import { blogs } from "../data/blogs";
import ProductCard from "../components/ProductCard";
import RevealOnScroll from "../components/RevealOnScroll";
import { Star } from "lucide-react";

const heroSlides = [
  { src: "/images/blogs/1.jpg", alt: "Bộ sưu tập thức uống chao oi. mừng ngày 20/10" },
  { src: "/images/blogs/2.jpg", alt: "Bộ sưu tập thức uống Merry SweetMas của chao oi." },
  { src: "/images/blogs/3.jpg", alt: "Sự kiện Trung Thu uống nước có quà của chao oi." }
];

const customerReviews = [
  { quote: "Hojicha kem muối béo mặn vừa vặn, quán lại mở nhạc êm, ngồi chill cuối tuần hết ý.", author: "Minh Anh" },
  { quote: "Cà phê phin dừa thơm rõ, đóng gói cẩn thận mà giao nhanh, nhận ly vẫn mát lạnh.", author: "Khánh Linh" },
  { quote: "Trà vải lài thanh mát kèm miếng matcha tiramisu mềm mịn, combo chạy deadline chuẩn bài.", author: "Gia Hân" },
  { quote: "Menu đa dạng từ trà sữa gạo đến cacao sữa chuối, món nào cũng chỉn chu từ vị đến hình thức.", author: "Quốc Bảo" },
  { quote: "Bánh xinh xỉu, ngọt thanh không ngán, ăn kèm ly cà phê mộc là đủ năng lượng cả buổi chiều.", author: "Thảo Vy" },
  { quote: "Quán ruột mới của hội mê trà thanh mát, không gian nhẹ nhàng mà giá quá ổn áp.", author: "Thanh Trúc" }
];

export default function HomePage({ onQuickAdd }) {
  // Lấy 4 món Best Seller nổi bật nhất cho Trang chủ
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);

  const changeHeroSlide = (direction) => {
    setActiveHeroSlide((current) => (current + direction + heroSlides.length) % heroSlides.length);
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

            <div className="home-hero-visual">
              <div className="home-hero-image-frame">
                <img
                  key={heroSlides[activeHeroSlide].src}
                  src={heroSlides[activeHeroSlide].src}
                  alt={heroSlides[activeHeroSlide].alt}
                />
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
              </div>
              <div className="home-hero-carousel-dots" role="group" aria-label="Chọn ảnh trang chủ">
                {heroSlides.map((slide, index) => (
                  <button
                    key={slide.src}
                    type="button"
                    className={`home-hero-carousel-dot ${activeHeroSlide === index ? "active" : ""}`}
                    aria-label={`Xem ảnh ${index + 1}`}
                    aria-current={activeHeroSlide === index ? "true" : undefined}
                    onClick={() => setActiveHeroSlide(index)}
                  />
                ))}
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* 2. Món Best Seller */}
      <section className="container" style={{ padding: "40px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
          <div>
            <span className="product-en">Được yêu thích nhất</span>
            <h2 style={{ fontSize: "2.5rem" }}>Signature tại chao oi.</h2>
          </div>
          <Link to="/menu" className="btn-outline">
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
      <section className="container" style={{ padding: "50px 24px" }}>
        <RevealOnScroll>
        <div
          style={{
            background: "#fff",
            borderRadius: 32,
            padding: 48,
            border: "1px solid var(--border-light)",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 40,
            alignItems: "center"
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&q=80"
            alt="Không gian quán chao oi"
            style={{ width: "100%", height: 340, objectFit: "cover", borderRadius: 20 }}
          />
          <div>
            <span className="product-en">Về chúng tôi</span>
            <h2 style={{ fontSize: "2.4rem", margin: "8px 0 16px" }}>
              Một góc nhỏ bình yên giữa nhịp sống vội.
            </h2>
            <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>
              Tại chao oi., mỗi thức uống đều được cân chỉnh tỷ lệ đường, đá và nguyên liệu tươi theo khẩu vị riêng của bạn. Ghé thăm các chi nhánh của chúng tôi hoặc đặt giao hàng nhanh trong 30 phút.
            </p>
            <div style={{ display: "flex", gap: 24, marginBottom: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Coffee size={20} color="var(--accent)" />
                <span style={{ fontWeight: 600, fontSize: "0.92rem" }}>100% Hạt rang mộc</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <MapPin size={20} color="var(--accent)" />
                <span style={{ fontWeight: 600, fontSize: "0.92rem" }}>3 Chi nhánh TP.HCM</span>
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
          <p>Chia sẻ thật từ những người đã chọn chao oi. cho ngày thêm vui.</p>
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

      {/* 5. Góc Tin tức (Blog Preview) */}
      <section className="container" style={{ padding: "40px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 }}>
          <div>
            <span className="product-en">Chuyện nhà chao oi.</span>
            <h2 style={{ fontSize: "2.5rem" }}>Tin tức & Workshop</h2>
          </div>
          <Link to="/blog" className="btn-outline">Đọc thêm bài viết</Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
          {blogs.slice(0, 3).map((blog, index) => (
            <RevealOnScroll key={blog.id} delay={index * 70}>
            <Link
              to={`/blog/${blog.id}`}
              style={{
                background: "#fff",
                borderRadius: 24,
                overflow: "hidden",
                border: "1px solid var(--border-light)",
                display: "flex",
                flexDirection: "column"
              }}
            >
              <img src={blog.image} alt={blog.title} style={{ width: "100%", height: 200, objectFit: "cover" }} />
              <div style={{ padding: 22 }}>
                <span style={{ fontSize: "0.78rem", color: "var(--accent)", fontWeight: 600 }}>
                  {blog.category} • {blog.date}
                </span>
                <h3 style={{ fontSize: "1.3rem", margin: "8px 0" }}>{blog.title}</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>{blog.summary}</p>
              </div>
            </Link>
            </RevealOnScroll>
          ))}
        </div>
      </section>
    </div>
  );
}