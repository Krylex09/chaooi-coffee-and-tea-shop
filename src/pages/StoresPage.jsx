import { useState } from "react";
import { MapPin, Clock, Phone, Navigation } from "lucide-react";
import { stores } from "../data/stores";
import RevealOnScroll from "../components/RevealOnScroll";

export default function StoresPage() {
  const [activeStore, setActiveStore] = useState(stores[0]);

  return (
    <div className="container stores-page">
      <div className="stores-heading">
        <span className="stores-eyebrow">Ghé thăm chao oi.</span>
        <h1>Hệ thống cửa hàng</h1>
      </div>

      {/* Bố cục 2 cột: Danh sách quán bên trái - Khung chi tiết & bản đồ bên phải */}
      <div className="stores-layout">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {stores.map((store, index) => {
            const isSelected = activeStore.id === store.id;
            return (
              <RevealOnScroll key={store.id} delay={index * 70}>
              <div
                onClick={() => setActiveStore(store)}
                style={{
                  background: "#fff",
                  padding: 24,
                  borderRadius: 24,
                  border: isSelected ? "2px solid var(--text-dark)" : "1px solid var(--border-light)",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  boxShadow: isSelected ? "var(--shadow-soft)" : "none"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <h3 style={{ fontSize: "1.45rem" }}>{store.name}</h3>
                  <span style={{ background: "var(--bg-sand)", padding: "4px 12px", borderRadius: 999, fontSize: "0.78rem", fontWeight: 600 }}>
                    {store.district}
                  </span>
                </div>

                <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <MapPin size={16} color="var(--accent)" /> {store.address}
                </p>
                <div style={{ display: "flex", gap: 20, fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Clock size={15} /> {store.hours}
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Phone size={15} /> {store.phone}
                  </span>
                </div>
              </div>
              </RevealOnScroll>
            );
          })}
        </div>

        {/* Khung xem chi tiết cửa hàng đang chọn */}
        <RevealOnScroll delay={120}>
        <div
          style={{
            background: "#fff",
            borderRadius: 28,
            overflow: "hidden",
            border: "1px solid var(--border-light)",
            boxShadow: "var(--shadow-soft)"
          }}
        >
          <img
            src={activeStore.image}
            alt={activeStore.name}
            style={{ width: "100%", height: 280, objectFit: "cover" }}
          />
          <div style={{ padding: 28 }}>
            <span className="product-en">Đang xem chi nhánh</span>
            <h2 style={{ fontSize: "2rem", margin: "4px 0 12px" }}>{activeStore.name}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.94rem", marginBottom: 20 }}>
              {activeStore.address}
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeStore.address)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
            >
              <Navigation size={16} /> Mở chỉ đường Google Maps
            </a>
          </div>
        </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}