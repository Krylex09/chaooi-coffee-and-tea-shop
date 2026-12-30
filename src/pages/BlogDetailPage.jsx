import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import { blogs, getHorizontalBlogImage, getVerticalBlogImage } from "../data/blogs";
import RevealOnScroll from "../components/RevealOnScroll";

export default function BlogDetailPage() {
  const { id } = useParams();
  const blog = blogs.find((b) => b.id === id);

  if (!blog) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <h2>Không tìm thấy bài viết!</h2>
        <Link to="/blog" className="btn-primary" style={{ marginTop: 16 }}>
          Quay lại Tin tức
        </Link>
      </div>
    );
  }

  const horizontalSrc = getHorizontalBlogImage(blog);
  const verticalSrc = getVerticalBlogImage(blog);

  return (
    <div className="container blog-detail" style={{ paddingTop: 36, maxWidth: 840 }}>
      <Link
        to="/blog"
        style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--text-muted)", marginBottom: 24, fontSize: "0.92rem" }}
      >
        <ArrowLeft size={17} /> Quay lại danh sách Tin tức
      </Link>

      <RevealOnScroll>
        <article
          className="blog-article-card"
          style={{ background: "#fff", borderRadius: 32, padding: "40px 44px", border: "1px solid var(--border-light)" }}
        >
          <div className="blog-article-header">
            <div style={{ display: "flex", gap: 16, fontSize: "0.85rem", color: "var(--accent)", fontWeight: 600, marginBottom: 12 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Tag size={15} /> {blog.category}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Calendar size={15} /> {blog.date}</span>
            </div>

            <h1 className="blog-article-title" style={{ fontSize: "2.8rem", lineHeight: 1.15, marginBottom: 24 }}>
              {blog.title}
            </h1>
          </div>

          <picture>
            {verticalSrc && (
              <source
                media="(max-width: 768px)"
                srcSet={encodeURI(verticalSrc)}
              />
            )}
            <img
              src={encodeURI(horizontalSrc)}
              alt={blog.title}
              className="blog-article-image"
              style={{ width: "100%", height: 380, objectFit: "cover", borderRadius: 20, marginBottom: 28, display: "block" }}
            />
          </picture>

          <p style={{ fontSize: "1.08rem", fontWeight: 600, color: "var(--text-dark)", marginBottom: 18 }}>
            {blog.summary}
          </p>

          {Array.isArray(blog.content) ? (
            <div className="blog-article-content">
              {blog.content.map((section, index) => (
                <section key={`${section.heading || "intro"}-${index}`}>
                  {section.heading && <h2>{section.heading}</h2>}
                  {section.text && <p>{section.text}</p>}
                  {section.items && (
                    <ul>
                      {section.items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: "1rem", color: "var(--text-muted)", lineHeight: 1.85 }}>
              {blog.content}
            </p>
          )}
        </article>
      </RevealOnScroll>
    </div>
  );
}