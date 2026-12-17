import { useState } from "react";
import { Link } from "react-router-dom";
import { blogs } from "../data/blogs";
import RevealOnScroll from "../components/RevealOnScroll";

export default function BlogPage() {
  const [selectedTag, setSelectedTag] = useState("Tất cả");
  const tags = ["Tất cả", ...new Set(["Câu chuyện", ...blogs.map((b) => b.category)])];

  const filteredBlogs =
    (selectedTag === "Tất cả" ? blogs : blogs.filter((b) => b.category === selectedTag))
      .sort((a, b) => {
        const [dayA, monthA, yearA] = a.date.split("/").map(Number);
        const [dayB, monthB, yearB] = b.date.split("/").map(Number);
        return new Date(yearB, monthB - 1, dayB) - new Date(yearA, monthA - 1, dayA);
      });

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
            className={`btn-outline ${selectedTag === tag ? "active" : ""}`}
            onClick={() => setSelectedTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Lưới bài viết */}
      {filteredBlogs.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 28 }}>
          {filteredBlogs.map((blog, index) => (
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
                  transition: "transform 0.25s"
                }}
              >
                <img src={blog.image} alt={blog.title} style={{ width: "100%", height: 220, objectFit: "cover" }} />
                <div style={{ padding: 24, flex: 1 }}>
                  <span style={{ fontSize: "0.8rem", color: "var(--accent)", fontWeight: 700 }}>
                    {blog.category} • {blog.date}
                  </span>
                  <h3 style={{ fontSize: "1.45rem", margin: "8px 0 10px", lineHeight: 1.3 }}>{blog.title}</h3>
                  <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>{blog.summary}</p>
                </div>
              </Link>
            </RevealOnScroll>
          ))}
        </div>
      ) : (
        <p className="blog-empty-state">Danh mục này hiện chưa có bài viết. Chao oi. sẽ sớm cập nhật câu chuyện mới nhé!</p>
      )}
    </div>
  );
}