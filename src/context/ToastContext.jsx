import { createContext, useContext, useState, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "info", duration = 3200) => {
      if (!message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  const toast = useMemo(
    () => ({
      success: (msg, duration) => showToast(msg, "success", duration),
      error: (msg, duration) => showToast(msg, "error", duration),
      info: (msg, duration) => showToast(msg, "info", duration)
    }),
    [showToast]
  );

  const palette = {
    success: { bg: "#E8F5E9", border: "#A5D6A7", color: "#1B5E20", Icon: CheckCircle2 },
    error: { bg: "#FDECEC", border: "#F5B7B1", color: "#B83B3B", Icon: AlertCircle },
    info: { bg: "#FFF8EB", border: "#E6C7A3", color: "#4A2C18", Icon: Info }
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {typeof document !== "undefined" &&
        toasts.length > 0 &&
        createPortal(
          <div
            aria-live="polite"
            style={{
              position: "fixed",
              bottom: "max(16px, env(safe-area-inset-bottom))",
              right: 16,
              left: "auto",
              zIndex: 1200,
              display: "flex",
              flexDirection: "column",
              gap: 10,
              maxWidth: "min(360px, calc(100vw - 32px))",
              pointerEvents: "none"
            }}
          >
            {toasts.map((item) => {
              const { bg, border, color, Icon } = palette[item.type] || palette.info;
              return (
                <div
                  key={item.id}
                  role="status"
                  style={{
                    pointerEvents: "auto",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    padding: "12px 14px",
                    borderRadius: 14,
                    background: bg,
                    color,
                    border: `1px solid ${border}`,
                    boxShadow: "0 10px 28px rgba(36, 27, 21, 0.14)",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    lineHeight: 1.4
                  }}
                >
                  <Icon size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span style={{ flex: 1, overflowWrap: "anywhere" }}>{item.message}</span>
                  <button
                    type="button"
                    aria-label="Đóng thông báo"
                    onClick={() => removeToast(item.id)}
                    style={{ color, opacity: 0.7, flexShrink: 0, marginTop: 1 }}
                  >
                    <X size={15} />
                  </button>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);