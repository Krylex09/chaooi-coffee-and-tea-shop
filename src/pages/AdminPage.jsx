import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  Package,
  Coffee,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Trash2,
  Plus,
  Pencil,
  TrendingUp,
  Clock,
  ShoppingBag,
  Sparkles,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useMenu } from "../context/MenuContext";
import { useToast } from "../context/ToastContext";
import { adminApi } from "../services/api";

const STATUS_OPTIONS = [
  { value: "pending", label: "Chờ xác nhận" },
  { value: "preparing", label: "Đang pha chế" },
  { value: "delivering", label: "Đang giao" },
  { value: "completed", label: "Hoàn thành" },
  { value: "cancelled", label: "Đã hủy" }
];

const PRODUCT_CATEGORIES = [
  "Cà phê",
  "Matcha & Houjicha",
  "Trà trái cây",
  "Cacao & Thức uống đặc biệt",
  "Bánh ngọt"
];

const EMPTY_FORM = {
  id: "",
  name: "",
  enName: "",
  category: "Cà phê",
  priceM: "",
  priceL: "",
  image: "/images/products/cf-01.png",
  description: "",
  isDrink: true,
  milkOptions: false,
  hasMatchaVariants: false,
  isBestSeller: false
};

const INPUT_STYLE = {
  width: "100%",
  minWidth: 0,
  padding: "10px 14px",
  borderRadius: 12,
  border: "1px solid var(--border-light)",
  background: "var(--bg-cream)",
  fontSize: "0.9rem"
};

export default function AdminPage() {
  const { currentUser, isAuthLoading, setIsAuthModalOpen } = useAuth();
  const { refreshMenu } = useMenu();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState("orders");
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // State cho Modal Thêm / Sửa món
  const [modalMode, setModalMode] = useState(null); // "create" | "edit" | null
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchStats = useCallback(async () => {
    if (!currentUser || currentUser.role !== "admin") return;
    try {
      const res = await adminApi.getStats();
      setStats(res.stats || null);
    } catch {
      // Không chặn giao diện chính nếu thống kê lỗi tạm thời
    }
  }, [currentUser]);

  const fetchData = useCallback(async () => {
    if (!currentUser || currentUser.role !== "admin") return;
    setLoading(true);
    setError("");
    try {
      const [tabRes] = await Promise.all([
        activeTab === "orders" ? adminApi.getOrders(statusFilter) : adminApi.getProducts(),
        fetchStats()
      ]);

      if (activeTab === "orders") {
        setOrders(tabRes.orders || []);
      } else {
        setProducts(tabRes.products || []);
      }
    } catch (err) {
      setError(err.message || "Không tải được dữ liệu quản trị!");
    } finally {
      setLoading(false);
    }
  }, [currentUser, activeTab, statusFilter, fetchStats]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Khóa cuộn nền khi mở modal Thêm / Sửa món
  useEffect(() => {
    document.body.classList.toggle("modal-open", Boolean(modalMode));
    return () => {
      document.body.classList.remove("modal-open");
    };
  }, [modalMode]);

  if (isAuthLoading) {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <p>Đang kiểm tra quyền truy cập...</p>
      </div>
    );
  }

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="container" style={{ padding: "80px 24px", textAlign: "center" }}>
        <h2 style={{ fontSize: "2.2rem", marginBottom: 12 }}>Khu vực dành cho Quản trị viên</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>
          {!currentUser
            ? "Vui lòng đăng nhập bằng tài khoản Admin để tiếp tục."
            : "Tài khoản hiện tại không có quyền quản trị."}
        </p>
        {!currentUser ? (
          <button type="button" className="btn-primary" onClick={() => setIsAuthModalOpen(true)}>
            Đăng nhập
          </button>
        ) : (
          <Link to="/" className="btn-outline">Về trang chủ</Link>
        )}
      </div>
    );
  }

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const res = await adminApi.updateOrder(orderId, { status: nextStatus });
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? res.order : o)));
      fetchStats();
      toast.success("Đã cập nhật trạng thái đơn hàng!");
    } catch (err) {
      toast.error(err.message || "Có lỗi xảy ra!");
    }
  };

  const handleTogglePaid = async (order) => {
    const nextPayment = order.paymentStatus === "paid" ? "unpaid" : "paid";
    try {
      const res = await adminApi.updateOrder(order.orderId, { paymentStatus: nextPayment });
      setOrders((prev) => prev.map((o) => (o.orderId === order.orderId ? res.order : o)));
      fetchStats();
      toast.success(
        nextPayment === "paid"
          ? "Đã xác nhận thanh toán!"
          : "Đã hoàn tác trạng thái thanh toán."
      );
    } catch (err) {
      toast.error(err.message || "Có lỗi xảy ra!");
    }
  };

  const handleToggleAvailable = async (product) => {
    const nextAvailable = product.isAvailable === false;
    try {
      const res = await adminApi.updateProduct(product.id, { isAvailable: nextAvailable });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? res.product : p)));
      refreshMenu();
      toast.success(
        nextAvailable
          ? `Đã mở bán lại "${product.name}"`
          : `Đã chuyển "${product.name}" sang Tạm hết`
      );
    } catch (err) {
      toast.error(err.message || "Có lỗi xảy ra!");
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Bạn chắc chắn muốn xóa vĩnh viễn món "${product.name}"?`)) return;
    try {
      await adminApi.deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      refreshMenu();
      toast.success(`Đã xóa món "${product.name}"`);
    } catch (err) {
      toast.error(err.message || "Có lỗi xảy ra!");
    }
  };

  const openCreateModal = () => {
    setFormData(EMPTY_FORM);
    setFormError("");
    setModalMode("create");
  };

  const openEditModal = (product) => {
    setFormData({
      id: product.id,
      name: product.name || "",
      enName: product.enName || "",
      category: product.category || "Cà phê",
      priceM: String(product.priceM ?? ""),
      priceL: product.priceL !== null && product.priceL !== undefined ? String(product.priceL) : "",
      image: product.image || "",
      description: product.description || "",
      isDrink: product.isDrink !== false,
      milkOptions: Boolean(product.milkOptions),
      hasMatchaVariants: Boolean(product.matchaVariants?.length),
      isBestSeller: Boolean(product.isBestSeller)
    });
    setFormError("");
    setModalMode("edit");
  };

  const handleCategoryChange = (nextCategory) => {
    const isBakery = nextCategory === "Bánh ngọt";
    const isMatcha = nextCategory === "Matcha & Houjicha";
    setFormData((prev) => ({
      ...prev,
      category: nextCategory,
      isDrink: isBakery ? false : true,
      milkOptions: isMatcha ? prev.milkOptions : false,
      hasMatchaVariants: isMatcha ? prev.hasMatchaVariants : false
    }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setFormError("");

    const priceMNum = Number(formData.priceM);
    const priceLNum = formData.priceL.trim() === "" ? null : Number(formData.priceL);

    if (Number.isNaN(priceMNum) || priceMNum < 0) {
      setFormError("Giá size M phải là số hợp lệ!");
      return;
    }
    if (priceLNum !== null && (Number.isNaN(priceLNum) || priceLNum < 0)) {
      setFormError("Giá size L không hợp lệ!");
      return;
    }

    const isMatchaCategory = formData.category === "Matcha & Houjicha";
    const effectiveMilkOptions = formData.isDrink && isMatchaCategory ? formData.milkOptions : false;
    const effectiveMatchaVariants = formData.isDrink && isMatchaCategory ? formData.hasMatchaVariants : false;

    setSavingProduct(true);
    try {
      if (modalMode === "create") {
        const res = await adminApi.createProduct({
          id: formData.id,
          name: formData.name,
          enName: formData.enName,
          category: formData.category,
          priceM: priceMNum,
          priceL: formData.isDrink ? priceLNum : null,
          image: formData.image,
          description: formData.description,
          isDrink: formData.isDrink,
          milkOptions: effectiveMilkOptions,
          hasMatchaVariants: effectiveMatchaVariants,
          isBestSeller: formData.isBestSeller
        });
        setProducts((prev) => [res.product, ...prev]);
      } else {
        const res = await adminApi.updateProduct(formData.id, {
          name: formData.name,
          enName: formData.enName,
          category: formData.category,
          priceM: priceMNum,
          priceL: formData.isDrink ? priceLNum : null,
          image: formData.image,
          description: formData.description,
          milkOptions: effectiveMilkOptions,
          hasMatchaVariants: effectiveMatchaVariants,
          isBestSeller: formData.isBestSeller
        });
        setProducts((prev) => prev.map((p) => (p.id === formData.id ? res.product : p)));
      }
      refreshMenu();
      toast.success(modalMode === "create" ? "Đã thêm món mới!" : "Đã lưu thay đổi món!");
      setModalMode(null);
    } catch (err) {
      setFormError(err.message || "Không thể lưu thông tin món!");
    } finally {
      setSavingProduct(false);
    }
  };

  const filteredProducts = products.filter((p) =>
    `${p.name} ${p.enName} ${p.category}`.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  return (
    <div className="container" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 80 }}>
      {/* Tiêu đề & Thanh chuyển tab */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, marginBottom: 24 }}>
        <div>
          <span className="menu-eyebrow" style={{ marginBottom: 4 }}>chao oi. Admin</span>
          <h1 style={{ fontSize: "clamp(1.9rem, 4vw, 2.5rem)" }}>Bảng điều khiển quán</h1>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link to="/" className="btn-outline">
            Về trang bán hàng
          </Link>
          <button
            type="button"
            className={activeTab === "orders" ? "btn-primary" : "btn-outline"}
            onClick={() => setActiveTab("orders")}
          >
            <Package size={16} /> Đơn hàng
          </button>
          <button
            type="button"
            className={activeTab === "products" ? "btn-primary" : "btn-outline"}
            onClick={() => setActiveTab("products")}
          >
            <Coffee size={16} /> Thực đơn
          </button>
          <button type="button" className="btn-outline" onClick={fetchData} disabled={loading}>
            <RefreshCw size={16} /> {loading ? "Đang tải..." : "Làm mới"}
          </button>
        </div>
      </div>

      {/* 4 Thẻ Thống kê nhanh */}
      {stats && (
        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))",
              gap: 14,
              marginBottom: 14
            }}
          >
            <div style={{ background: "#fff", borderRadius: 18, padding: 18, border: "1px solid var(--border-light)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: "var(--text-muted)", fontSize: "0.82rem", marginBottom: 6 }}>
                <span>Doanh thu hôm nay</span>
                <TrendingUp size={16} color="var(--accent)" />
              </div>
              <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--text-dark)" }}>
                {stats.todayRevenue.toLocaleString("vi-VN")}đ
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: 18, padding: 18, border: "1px solid var(--border-light)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: "var(--text-muted)", fontSize: "0.82rem", marginBottom: 6 }}>
                <span>Tổng doanh thu</span>
                <TrendingUp size={16} color="#2E7D32" />
              </div>
              <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "#2E7D32" }}>
                {stats.totalRevenue.toLocaleString("vi-VN")}đ
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: 18, padding: 18, border: "1px solid var(--border-light)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: "var(--text-muted)", fontSize: "0.82rem", marginBottom: 6 }}>
                <span>Đơn chờ xác nhận</span>
                <Clock size={16} color="#E65100" />
              </div>
              <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "#E65100" }}>
                {stats.pendingOrders} đơn
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: 18, padding: 18, border: "1px solid var(--border-light)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: "var(--text-muted)", fontSize: "0.82rem", marginBottom: 6 }}>
                <span>Tổng đơn hợp lệ</span>
                <ShoppingBag size={16} color="var(--text-dark)" />
              </div>
              <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--text-dark)" }}>
                {stats.totalOrders} đơn
              </div>
            </div>
          </div>

          {stats.topProducts?.length > 0 && (
            <div style={{ background: "#fff", borderRadius: 18, padding: "14px 18px", border: "1px solid var(--border-light)" }}>
              <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: 10 }}>
                Top món bán chạy
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {stats.topProducts.map((tp, idx) => (
                  <span
                    key={tp._id || idx}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 999,
                      background: "var(--bg-cream)",
                      fontSize: "0.82rem",
                      fontWeight: 600
                    }}
                  >
                    #{idx + 1} {tp.name} ({tp.totalQty} ly/phần)
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div style={{ background: "#FDECEC", color: "#B83B3B", padding: "12px 16px", borderRadius: 12, marginBottom: 20 }}>
          {error}
        </div>
      )}

      {/* TAB 1: QUẢN LÝ ĐƠN HÀNG */}
      {activeTab === "orders" && (
        <div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
            <button
              type="button"
              className={`btn-outline ${statusFilter === "" ? "active" : ""}`}
              onClick={() => setStatusFilter("")}
            >
              Tất cả
            </button>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`btn-outline ${statusFilter === opt.value ? "active" : ""}`}
                onClick={() => setStatusFilter(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {orders.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>Chưa có đơn hàng nào.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {orders.map((order) => (
                <div
                  key={order.orderId}
                  style={{
                    background: "#fff",
                    borderRadius: 20,
                    padding: "clamp(16px, 3vw, 20px)",
                    border: "1px solid var(--border-light)"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
                    <div>
                      <strong style={{ fontSize: "1.1rem" }}>{order.orderId}</strong>
                      <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginLeft: 10 }}>
                        {order.date}
                      </span>
                    </div>
                    <strong style={{ fontSize: "1.15rem", color: "var(--accent)" }}>
                      {order.finalTotal.toLocaleString("vi-VN")}đ
                    </strong>
                  </div>

                  <p style={{ fontSize: "0.9rem", marginBottom: 6, overflowWrap: "anywhere" }}>
                    <strong>Khách:</strong> {order.customerName} ({order.phone}) •{" "}
                    {order.deliveryMethod === "ship" ? `Giao đến: ${order.address}` : `Nhận tại: ${order.pickupStore}`}
                  </p>
                  {order.note && (
                    <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 8 }}>
                      Ghi chú: {order.note}
                    </p>
                  )}

                  <div style={{ fontSize: "0.85rem", background: "var(--bg-cream)", padding: "10px 14px", borderRadius: 12, marginBottom: 14 }}>
                    {order.items.map((item, idx) => (
                      <div key={idx}>
                        - {item.quantity}x {item.name} {item.isDrink ? `(Size ${item.size})` : ""}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Trạng thái:</label>
                      <select
                        value={order.status || "pending"}
                        onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                        style={{
                          padding: "8px 12px",
                          borderRadius: 10,
                          border: "1px solid var(--border-light)",
                          background: "var(--bg-cream)",
                          fontWeight: 600
                        }}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTogglePaid(order)}
                      style={{
                        padding: "8px 14px",
                        borderRadius: 999,
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        background: order.paymentStatus === "paid" ? "#E8F5E9" : "#FFF3E0",
                        color: order.paymentStatus === "paid" ? "#2E7D32" : "#E65100",
                        border: "1px solid currentColor"
                      }}
                    >
                      {order.paymentStatus === "paid" ? "Đã thanh toán (Bấm để hoàn tác)" : "Xác nhận đã thanh toán"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: QUẢN LÝ THỰC ĐƠN */}
      {activeTab === "products" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
            <input
              type="text"
              placeholder="Tìm nhanh tên món hoặc danh mục..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: "1 1 260px",
                maxWidth: 420,
                padding: "11px 16px",
                borderRadius: 12,
                border: "1px solid var(--border-light)",
                background: "#fff"
              }}
            />

            <button type="button" className="btn-primary" onClick={openCreateModal}>
              <Plus size={17} /> Thêm món mới
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 310px), 1fr))",
              gap: 16
            }}
          >
            {filteredProducts.map((p) => {
              const isAvailable = p.isAvailable !== false;
              return (
                <div
                  key={p.id}
                  style={{
                    background: "#fff",
                    borderRadius: 18,
                    padding: 16,
                    border: "1px solid var(--border-light)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 14,
                    opacity: isAvailable ? 1 : 0.68
                  }}
                >
                  {/* Tầng trên: Ảnh + Thông tin */}
                  <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
                    <img
                      src={p.image}
                      alt={p.name}
                      style={{
                        width: 60,
                        height: 60,
                        objectFit: "contain",
                        borderRadius: 12,
                        background: "var(--bg-cream)",
                        flexShrink: 0
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <span style={{ fontWeight: 700, fontSize: "1rem", lineHeight: 1.3 }}>{p.name}</span>
                        {p.isBestSeller && (
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 3,
                              fontSize: "0.7rem",
                              fontWeight: 700,
                              padding: "2px 7px",
                              borderRadius: 999,
                              background: "#FFF3E0",
                              color: "#E65100"
                            }}
                          >
                            <Sparkles size={11} /> Best
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: 2 }}>
                        {p.category}
                      </div>
                      <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--accent)", marginTop: 4 }}>
                        {p.priceM.toLocaleString("vi-VN")}đ
                        {p.priceL ? ` / ${p.priceL.toLocaleString("vi-VN")}đ` : ""}
                      </div>
                    </div>
                  </div>

                  {/* Tầng dưới: Thanh thao tác */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 8,
                      paddingTop: 12,
                      borderTop: "1px solid var(--border-light)"
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleAvailable(p)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "7px 12px",
                        borderRadius: 999,
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        background: isAvailable ? "#E8F5E9" : "#FFF3E0",
                        color: isAvailable ? "#2E7D32" : "#E65100"
                      }}
                    >
                      {isAvailable ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                      {isAvailable ? "Còn hàng" : "Tạm hết"}
                    </button>

                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "7px 12px",
                          borderRadius: 999,
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          background: "var(--bg-sand)",
                          color: "var(--text-dark)"
                        }}
                      >
                        <Pencil size={13} /> Sửa
                      </button>

                      <button
                        type="button"
                        title={`Xóa ${p.name}`}
                        onClick={() => handleDeleteProduct(p)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "7px 11px",
                          borderRadius: 999,
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          background: "#FDECEC",
                          color: "#B83B3B"
                        }}
                      >
                        <Trash2 size={13} /> Xóa
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL THÊM / SỬA MÓN (Portal ra document.body để tránh transform của page transition) */}
      {modalMode &&
        createPortal(
          <div className="overlay-backdrop" onClick={() => setModalMode(null)}>
            <div
              className="modal-box"
              style={{ maxWidth: 520, maxHeight: "90vh", overflowY: "auto" }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setModalMode(null)}
                style={{
                  position: "absolute",
                  top: 18,
                  right: 18,
                  background: "var(--bg-sand)",
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <X size={18} />
              </button>

              <h2 style={{ fontSize: "1.8rem", marginBottom: 16 }}>
                {modalMode === "create" ? "Thêm món mới" : "Chỉnh sửa thông tin món"}
              </h2>

              {formError && (
                <div style={{ background: "#FDECEC", color: "#B83B3B", padding: "10px 14px", borderRadius: 10, fontSize: "0.85rem", marginBottom: 14 }}>
                  {formError}
                </div>
              )}

              <form onSubmit={handleSaveProduct} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {modalMode === "create" && (
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Mã món (VD: cf-99) *</label>
                    <input
                      type="text"
                      required
                      value={formData.id}
                      onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                      style={INPUT_STYLE}
                    />
                  </div>
                )}

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Tên món (Tiếng Việt) *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={INPUT_STYLE}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Tên tiếng Anh *</label>
                  <input
                    type="text"
                    required
                    value={formData.enName}
                    onChange={(e) => setFormData({ ...formData, enName: e.target.value })}
                    style={INPUT_STYLE}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Danh mục *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    style={INPUT_STYLE}
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 160px), 1fr))", gap: 10 }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Giá Size M (đ) *</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={formData.priceM}
                      onChange={(e) => setFormData({ ...formData, priceM: e.target.value })}
                      style={INPUT_STYLE}
                    />
                  </div>
                  {formData.isDrink && (
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Giá Size L (đ, trống nếu 1 size)</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.priceL}
                        onChange={(e) => setFormData({ ...formData, priceL: e.target.value })}
                        style={INPUT_STYLE}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Đường dẫn ảnh *</label>
                  <input
                    type="text"
                    required
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    style={INPUT_STYLE}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>Mô tả ngắn</label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    style={INPUT_STYLE}
                  />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 4 }}>
                  {modalMode === "create" && (
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.86rem", fontWeight: 600 }}>
                      <input
                        type="checkbox"
                        checked={formData.isDrink}
                        onChange={(e) => setFormData({ ...formData, isDrink: e.target.checked })}
                      />
                      Là đồ uống (có Size / Đá / Đường)
                    </label>
                  )}

                  {formData.isDrink && formData.category === "Matcha & Houjicha" && (
                    <>
                      <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.86rem", fontWeight: 600 }}>
                        <input
                          type="checkbox"
                          checked={formData.hasMatchaVariants}
                          onChange={(e) => setFormData({ ...formData, hasMatchaVariants: e.target.checked })}
                        />
                        Tùy chọn Chọn loại Matcha (Nhật / Ô Long / Đài)
                      </label>

                      <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.86rem", fontWeight: 600 }}>
                        <input
                          type="checkbox"
                          checked={formData.milkOptions}
                          onChange={(e) => setFormData({ ...formData, milkOptions: e.target.checked })}
                        />
                        Tùy chọn Chọn loại sữa (Oatside / Tươi / Meiji / Gấu)
                      </label>
                    </>
                  )}

                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.86rem", fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={formData.isBestSeller}
                      onChange={(e) => setFormData({ ...formData, isBestSeller: e.target.checked })}
                    />
                    Đánh dấu Best Seller
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={savingProduct}
                  className="btn-primary"
                  style={{ width: "100%", justifyContent: "center", marginTop: 8 }}
                >
                  {savingProduct ? "Đang lưu..." : modalMode === "create" ? "Thêm vào thực đơn" : "Lưu thay đổi"}
                </button>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}