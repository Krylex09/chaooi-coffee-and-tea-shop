import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { blogs, getHorizontalBlogImage } from "../data/blogs";
import RevealOnScroll from "../components/RevealOnScroll";

const POSTS_PER_PAGE = 3;
const PAGINATED_TAGS = ["Tất cả", "Sự kiện"];

function parseBlogDate(dateStr = "") {
  const parts = dateStr.split(/[/-]/).map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  const [day, month, year] = parts;
  return new Date(year, month - 1, day).getTime();
}

export default function BlogPage() {
  const [selectedTag, setSelectedTag] = useState("Tất cả");
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 768 : false
  );
  const gridRef = useRef(null);

  const tags = ["Tất cả", ...new Set(["Câu chuyện", ...blogs.map((b) => b.category).filter(Boolean)])];

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const filteredBlogs = useMemo(() => {
    return blogs
      .filter((b) => selectedTag === "Tất cả" || b.category === selectedTag)
      .sort((a, b) => parseBlogDate(b.date) - parseBlogDate(a.date));
  }, [selectedTag]);

  const shouldPaginate =
    isMobile &&
    PAGINATED_TAGS.includes(selectedTag) &&
    filteredBlogs.length > POSTS_PER_PAGE;

  const totalPages = shouldPaginate
    ? Math.ceil(filteredBlogs.length / POSTS_PER_PAGE)
    : 1;

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedTag, isMobile]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const visibleBlogs = useMemo(() => {
    if (!shouldPaginate) return filteredBlogs;
    const start = (currentPage - 1) * POSTS_PER_PAGE;
    return filteredBlogs.slice(start, start + POSTS_PER_PAGE);
  }, [filteredBlogs, shouldPaginate, currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="container" style={{ paddingTop: 44 }}>
      <div className="menu-heading">
        <span className="menu-eyebrow">Chuyện nhà chao oi.</span>
        <h1>Tin tức &amp; Câu chuyện</h1>
      </div>

      {/* Bộ lọc chủ đề bài viết */}
      <div className="blog-tag-filters">
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`btn-outline ${selectedTag === tag ? "active" : ""}`}
            onClick={() => setSelectedTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Lưới bài viết */}
      {visibleBlogs.length > 0 ? (
        <>
          <div
            ref={gridRef}
            className="blog-grid"
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 28 }}
          >
            {visibleBlogs.map((blog, index) => {
              const horizontalSrc = getHorizontalBlogImage(blog);

              return (
                <RevealOnScroll key={blog.id} delay={(index % 4) * 70}>
                  <Link
                    to={`/blog/${blog.id}`}
                    style={{
                      background: "#fff",
                      borderRadius: 24,
                      overflow: "hidden",
                      border: "1px solid var(--border-light)",
                      display: "flex",
                      flexDirection: "column",
                      height: "100%",
                      transition: "transform 0.25s"
                    }}
                  >
                    <img
                      src={encodeURI(horizontalSrc)}
                      alt={blog.title}
                      className="blog-card-image"
                      style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }}
                    />
                    <div style={{ padding: 24, flex: 1 }}>
                      <span style={{ fontSize: "0.8rem", color: "var(--accent)", fontWeight: 700 }}>
                        {blog.category} • {blog.date}
                      </span>
                      <h3 style={{ fontSize: "1.45rem", margin: "8px 0 10px", lineHeight: 1.3 }}>{blog.title}</h3>
                      <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>{blog.summary}</p>
                    </div>
                  </Link>
                </RevealOnScroll>
              );
            })}
          </div>

          {shouldPaginate && totalPages > 1 && (
            <nav className="menu-pagination" aria-label="Phân trang tin tức">
              <button
                type="button"
                className="menu-page-btn"
                aria-label="Trang trước"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                <ChevronLeft size={16} />
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  className={`menu-page-btn ${page === currentPage ? "active" : ""}`}
                  aria-current={page === currentPage ? "page" : undefined}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                className="menu-page-btn"
                aria-label="Trang tiếp theo"
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </>
      ) : (
        <p className="blog-empty-state">Danh mục này hiện chưa có bài viết. Chao oi. sẽ sớm cập nhật câu chuyện mới nhé!</p>
      )}
    </div>
  );
}