import { useState, useEffect } from "react";
import { Award, Gift, CheckCircle2, Sparkles, CircleHelp, ChevronDown } from "lucide-react";
import { rewardsList as fallbackRewards } from "../data/rewards";
import { rewardsApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import RevealOnScroll from "../components/RevealOnScroll";

export default function RewardsPage() {
  const { currentUser, setIsAuthModalOpen, redeemReward } = useAuth();
  const [feedback, setFeedback] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);
  const [redeemingId, setRedeemingId] = useState(null);
  const [rewards, setRewards] = useState(fallbackRewards);

  useEffect(() => {
    rewardsApi
      .list()
      .then((res) => {
        if (Array.isArray(res.rewards) && res.rewards.length > 0) {
          setRewards(res.rewards);
        }
      })
      .catch(() => {
        // Giữ fallback nếu server chưa sẵn sàng
      });
  }, []);

  const faqItems = [
    {
      question: "Làm sao để trở thành thành viên?",
      answer: "Bạn chỉ cần đăng ký tài khoản chao oi. bằng thông tin cá nhân và số điện thoại. Tài khoản mới được tặng 10 điểm khởi đầu để bắt đầu hành trình đổi quà."
    },
    {
      question: "Cách tích điểm như thế nào?",
      answer: "Với mỗi 5.000đ chi tiêu trên hóa đơn sau ưu đãi, bạn tích lũy được ngay 1 điểm thưởng. Điểm sẽ được cộng sau khi hoàn tất đơn hàng."
    },
    {
      question: "Điểm thưởng có thời hạn không?",
      answer: "Điểm thưởng được lưu trong tài khoản thành viên. Hiện tại, điểm chưa có ngày hết hạn."
    },
    {
      question: "Tôi có thể đổi điểm thành gì?",
      answer: `Bạn có thể đổi điểm lấy các ưu đãi đang có: ${rewards.map((reward) => `${reward.title} (${reward.pointsCost} điểm)`).join(", ")}. Danh mục quà tặng có thể được cập nhật theo từng thời điểm.`
    },
    {
      question: "Làm sao để lên hạng thành viên?",
      answer: "Tích lũy từ 100 điểm để đạt Hạng Vàng và từ 200 điểm để đạt Hạng Kim Cương. Hạng thành viên càng cao, bạn càng có cơ hội nhận thêm nhiều ưu đãi."
    }
  ];

  const handleRedeem = async (reward) => {
    setRedeemingId(reward.id);
    try {
      const res = await redeemReward(reward);
      setFeedback({ type: res.success ? "success" : "error", text: res.message });
      setTimeout(() => setFeedback(null), 4000);
    } finally {
      setRedeemingId(null);
    }
  };

  // Xác định hạng thẻ dựa trên điểm hiện tại
  const getTier = (points) => {
    if (points >= 200) return { name: "Hạng Kim Cương", next: "Đã đạt hạng tối đa", progress: 100 };
    if (points >= 100) return { name: "Hạng Vàng", next: `Còn ${200 - points} điểm lên Kim Cương`, progress: (points / 200) * 100 };
    return { name: "Hạng Bạc", next: `Còn ${100 - points} điểm lên Hạng Vàng`, progress: points };
  };

  const tierInfo = currentUser ? getTier(currentUser.points) : null;

  return (
    <div className="container" style={{ paddingTop: 44 }}>
      <div className="menu-heading rewards-heading">
        <span className="menu-eyebrow">chao oi. Rewards</span>
        <h1 className="rewards-heading-title">Thành viên &amp; Đổi thưởng</h1>
        <p className="rewards-points-note">
          Với mỗi 5.000đ chi tiêu trên hóa đơn, bạn sẽ tích lũy được ngay 1 điểm thưởng để quy đổi quà tặng hoặc voucher ưu đãi.
        </p>
      </div>

      {/* Thẻ trạng thái thành viên */}
      <RevealOnScroll>
        <div
          className="rewards-hero-card"
          style={{
            background: "linear-gradient(135deg, #241B15 0%, #3E2F25 100%)",
            color: "#fff",
            borderRadius: 28,
            padding: "36px 40px",
            marginBottom: 44
          }}
        >
          {currentUser ? (
            <>
              <div className="rewards-hero-info">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.12)", padding: "5px 14px", borderRadius: 999, fontSize: "0.82rem", color: "#E6B88A" }}>
                  <Sparkles size={14} /> {tierInfo.name}
                </span>
                <h2 style={{ fontSize: "2.3rem", marginTop: 10 }}>Xin chào, {currentUser.name}</h2>
                <p style={{ color: "#C8BEB5", fontSize: "0.9rem", marginTop: 4 }}>{tierInfo.next}</p>

                {/* Thanh tiến trình hạng thẻ */}
                <div style={{ background: "rgba(255,255,255,0.15)", height: 8, borderRadius: 999, marginTop: 16, maxWidth: 380, overflow: "hidden" }}>
                  <div style={{ background: "#B87D4B", width: `${Math.min(100, tierInfo.progress)}%`, height: "100%", borderRadius: 999 }} />
                </div>
              </div>

              <div className="rewards-points-box">
                <span style={{ fontSize: "0.85rem", color: "#C8BEB5" }}>Điểm khả dụng</span>
                <div className="rewards-points-value">
                  {currentUser.points}
                </div>
                <span style={{ fontSize: "0.8rem", color: "#C8BEB5" }}>điểm thưởng</span>
              </div>
            </>
          ) : (
            <>
              <div className="rewards-hero-info">
                <h2 style={{ fontSize: "2.2rem", marginBottom: 6 }}>Bạn chưa đăng nhập tài khoản thành viên</h2>
                <p style={{ color: "#C8BEB5", fontSize: "0.94rem" }}>
                  Đăng ký ngay hôm nay để nhận miễn phí 10 điểm khởi đầu và bắt đầu đổi quà!
                </p>
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ background: "#B87D4B" }}
                onClick={() => setIsAuthModalOpen(true)}
              >
                <Award size={18} /> Đăng nhập / Đăng ký ngay
              </button>
            </>
          )}
        </div>
      </RevealOnScroll>

      {/* Thông báo khi bấm đổi quà */}
      {feedback && (
        <div
          style={{
            background: feedback.type === "success" ? "#E8F5E9" : "#FDECEC",
            color: feedback.type === "success" ? "#2E7D32" : "#B83B3B",
            padding: "14px 20px",
            borderRadius: 16,
            marginBottom: 24,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 10
          }}
        >
          <CheckCircle2 size={20} /> {feedback.text}
        </div>
      )}

      {/* Danh sách quà đổi điểm */}
      <h2 style={{ fontSize: "2.2rem", marginBottom: 24 }}>Danh mục ưu đãi đổi điểm</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: 24 }}>
        {rewards.map((rw, index) => {
          const isLoading = redeemingId === rw.id;
          return (
            <RevealOnScroll key={rw.id} delay={(index % 4) * 70}>
              <div
                style={{
                  background: "#fff",
                  borderRadius: 24,
                  overflow: "hidden",
                  border: "1px solid var(--border-light)",
                  display: "flex",
                  flexDirection: "column"
                }}
              >
                <img src={rw.image} alt={rw.title} style={{ width: "100%", height: 180, objectFit: "cover" }} />
                <div style={{ padding: 24, flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--accent)", fontWeight: 700, fontSize: "0.85rem" }}>
                      <Gift size={15} /> {rw.pointsCost} điểm
                    </span>
                    <h3 style={{ fontSize: "1.45rem", margin: "6px 0 8px" }}>{rw.title}</h3>
                    <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: 20 }}>{rw.description}</p>
                  </div>

                  <button
                    type="button"
                    className="btn-primary"
                    disabled={isLoading || redeemingId !== null}
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => handleRedeem(rw)}
                  >
                    {isLoading ? "Đang đổi mã..." : `Đổi ${rw.pointsCost} điểm lấy mã`}
                  </button>
                </div>
              </div>
            </RevealOnScroll>
          );
        })}
      </div>

      <RevealOnScroll>
        <section className="rewards-faq" aria-labelledby="rewards-faq-title">
          <div className="rewards-faq-heading">
            <CircleHelp size={24} />
            <div>
              <h2 id="rewards-faq-title">Quyền lợi thành viên</h2>
              <p>Nâng hạng để nhận nhiều ưu đãi hơn</p>
            </div>
          </div>

          <div className="rewards-faq-list">
            {faqItems.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div className={`rewards-faq-item ${isOpen ? "open" : ""}`} key={item.question}>
                  <button
                    className="rewards-faq-trigger"
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                  >
                    <span>{item.question}</span>
                    <ChevronDown size={20} aria-hidden="true" />
                  </button>
                  {isOpen && <p className="rewards-faq-answer">{item.answer}</p>}
                </div>
              );
            })}
          </div>
        </section>
      </RevealOnScroll>
    </div>
  );
}