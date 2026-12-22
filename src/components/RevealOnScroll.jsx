import { useEffect, useRef, useState } from "react";

export default function RevealOnScroll({
  children,
  delay = 0,
  variant = "fade-up",
  threshold = 0.08,
  rootMargin = "0px 0px -28px 0px",
  className = "",
  style = {},
  forceVisible = false,
}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(() => {
    if (forceVisible) return true;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (forceVisible) {
      setIsVisible(true);
      return;
    }

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setIsVisible(true);
      return;
    }

    const el = ref.current;
    if (!el || isVisible) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [forceVisible, isVisible, threshold, rootMargin]);

  const active = isVisible || forceVisible;

  return (
    <div
      ref={ref}
      className={`reveal-item reveal-${variant} ${active ? "is-visible" : ""} ${className}`.trim()}
      style={{
        transitionDelay: active && !forceVisible ? `${delay}ms` : "0ms",
        ...style,
      }}
    >
      {children}
    </div>
  );
}