import { useState } from "react";
import { X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthModal() {
  const { isAuthModalOpen, setIsAuthModalOpen, login, register } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (isRegisterMode) {
        if (!name.trim() || !email.trim() || !phone.trim() || !password) {
          setError("Vui lòng điền đầy đủ thông tin!");
          return;
        }
        const res = await register(name, email, phone, password);
        if (!res.success) setError(res.message);
      } else {
        const res = await login(email, password);
        if (!res.success) setError(res.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px 16px",
    borderRadius: 12,
    border: "1px solid var(--border-light)",
    background: "var(--bg-cream)",
    fontSize: "0.92rem",
    marginBottom: 12
  };

  return (
    <div className="overlay-backdrop" onClick={() => setIsAuthModalOpen(false)}>
      <div className="modal-box" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => setIsAuthModalOpen(false)}
          style={{ position: "absolute", top: 20, right: 20, background: "var(--bg-sand)", width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <X size={18} />
        </button>

        <h2 style={{ fontSize: "2rem", marginBottom: 6 }}>
          {isRegisterMode ? "Gia nhập chao oi." : "Chào mừng trở lại"}
        </h2>
        <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: 20 }}>
          {isRegisterMode
            ? "Đăng ký thành viên mới để nhận ngay 10 điểm tích lũy đổi quà."
            : "Đăng nhập để tích điểm và sử dụng ưu đãi thành viên."}
        </p>

        {error && (
          <div style={{ background: "#FDECEC", color: "#B83B3B", padding: "10px 14px", borderRadius: 10, fontSize: "0.85rem", marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegisterMode && (
            <>
              <input
                type="text"
                placeholder="Họ và tên của bạn"
                style={inputStyle}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                type="tel"
                placeholder="Số điện thoại"
                style={inputStyle}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </>
          )}

          <input
            type="email"
            placeholder="Email"
            style={inputStyle}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Mật khẩu"
            style={inputStyle}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            className="btn-primary"
            disabled={isSubmitting}
            style={{ width: "100%", justifyContent: "center", marginTop: 6 }}
          >
            {isSubmitting
              ? "Đang xử lý..."
              : isRegisterMode
                ? "Đăng ký & Nhận 10 điểm"
                : "Đăng nhập"}
          </button>
        </form>

        <p style={{ textAlign: "center", fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 18 }}>
          {isRegisterMode ? "Đã có tài khoản? " : "Chưa có tài khoản thành viên? "}
          <button
            type="button"
            style={{ color: "var(--accent)", fontWeight: 700 }}
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              setError("");
            }}
          >
            {isRegisterMode ? "Đăng nhập ngay" : "Đăng ký ngay"}
          </button>
        </p>
      </div>
    </div>
  );
}