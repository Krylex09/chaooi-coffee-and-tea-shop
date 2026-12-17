import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Danh sách tất cả tài khoản đã đăng ký
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem("chaooi_users");
    return saved ? JSON.parse(saved) : [];
  });

  // Tài khoản đang đăng nhập hiện tại
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("chaooi_current_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Đồng bộ dữ liệu vào localStorage
  useEffect(() => {
    localStorage.setItem("chaooi_users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("chaooi_current_user", JSON.stringify(currentUser));
      // Cập nhật lại thông tin user này trong mảng users tổng
      setUsers((prev) =>
        prev.map((u) => (u.email === currentUser.email ? currentUser : u))
      );
    } else {
      localStorage.removeItem("chaooi_current_user");
    }
  }, [currentUser]);

  // 1. Đăng ký tài khoản mới (Tặng sẵn 10 điểm trải nghiệm)
  const register = (name, email, phone, password) => {
    if (users.some((u) => u.email === email)) {
      return { success: false, message: "Email này đã được sử dụng!" };
    }
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      phone,
      password,
      points: 10, // Tặng 10 điểm chào mừng thành viên mới
      vouchers: [], // Ví voucher đã đổi
      orders: [] // Lịch sử đơn hàng
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    setIsAuthModalOpen(false);
    return { success: true };
  };

  // 2. Đăng nhập
  const login = (email, password) => {
    const found = users.find((u) => u.email === email && u.password === password);
    if (!found) {
      return { success: false, message: "Sai email hoặc mật khẩu!" };
    }
    setCurrentUser(found);
    setIsAuthModalOpen(false);
    return { success: true };
  };

  // 3. Đăng xuất
  const logout = () => {
    setCurrentUser(null);
  };

  // 4. Đổi điểm lấy Voucher ở trang Thành viên & Đổi thưởng
  const redeemReward = (reward) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return { success: false, message: "Vui lòng đăng nhập để đổi thưởng!" };
    }
    if (currentUser.points < reward.pointsCost) {
      return { success: false, message: "Bạn chưa đủ điểm để đổi quà này!" };
    }

    // Tạo mã voucher ngẫu nhiên
    const randomNum = Math.floor(100 + Math.random() * 900);
    const newVoucher = {
      code: `${reward.codePrefix}-${randomNum}`,
      title: reward.title,
      discountAmount: reward.discountAmount,
      isUsed: false,
      redeemedAt: new Date().toLocaleDateString("vi-VN")
    };

    setCurrentUser((prev) => ({
      ...prev,
      points: prev.points - reward.pointsCost,
      vouchers: [newVoucher, ...prev.vouchers]
    }));

    return {
      success: true,
      message: `Đổi thành công! Mã của bạn là ${newVoucher.code}`
    };
  };

  // 5. Lưu đơn hàng sau khi thanh toán & Cộng điểm thưởng (5.000đ = 1 điểm)
  const placeOrder = (orderData, usedVoucherCode = null) => {
    const earnedPoints = Math.floor(orderData.finalTotal / 5000);
    const newOrder = {
      orderId: `ORD-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleString("vi-VN"),
      ...orderData,
      earnedPoints
    };

    if (currentUser) {
      setCurrentUser((prev) => ({
        ...prev,
        points: prev.points + earnedPoints,
        // Đánh dấu voucher đã sử dụng (nếu có dùng)
        vouchers: prev.vouchers.map((v) =>
          v.code === usedVoucherCode ? { ...v, isUsed: true } : v
        ),
        orders: [newOrder, ...prev.orders]
      }));
    }

    return newOrder;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthModalOpen,
        setIsAuthModalOpen,
        register,
        login,
        logout,
        redeemReward,
        placeOrder
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);