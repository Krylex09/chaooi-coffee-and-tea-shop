import { useEffect, useRef, useState } from "react";

export default function RevealOnScroll({
  children,
  delay = 0,
  className = "",
  style = {}
}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el); // Chỉ chạy 1 lần khi xuất hiện cho nhẹ máy
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -36px 0px"
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-item ${isVisible ? "is-visible" : ""} ${className}`.trim()}
      style={{
        transitionDelay: `${delay}ms`,
        ...style
      }}
    >
      {children}
    </div>
  );
}