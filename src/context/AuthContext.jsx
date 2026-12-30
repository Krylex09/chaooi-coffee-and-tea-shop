import { createContext, useContext, useState, useEffect } from "react";
import { authApi, rewardsApi, ordersApi, tokenStorage } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(() => Boolean(tokenStorage.get()));
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Tự động khôi phục phiên đăng nhập từ JWT khi tải lại trang (F5)
  useEffect(() => {
    const token = tokenStorage.get();
    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    authApi
      .me()
      .then((res) => {
        setCurrentUser(res.user);
      })
      .catch(() => {
        tokenStorage.clear();
        setCurrentUser(null);
      })
      .finally(() => {
        setIsAuthLoading(false);
      });
  }, []);

  // 1. Đăng ký tài khoản mới
  const register = async (name, email, phone, password) => {
    try {
      const res = await authApi.register({ name, email, phone, password });
      tokenStorage.set(res.token);
      setCurrentUser(res.user);
      setIsAuthModalOpen(false);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  // 2. Đăng nhập
  const login = async (email, password) => {
    try {
      const res = await authApi.login({ email, password });
      tokenStorage.set(res.token);
      setCurrentUser(res.user);
      setIsAuthModalOpen(false);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  // 3. Đăng xuất
  const logout = () => {
    tokenStorage.clear();
    setCurrentUser(null);
  };

  // 4. Đổi điểm lấy Voucher
  const redeemReward = async (reward) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return { success: false, message: "Vui lòng đăng nhập để đổi thưởng!" };
    }

    try {
      const res = await rewardsApi.redeem(reward.id);
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              points: res.points,
              vouchers: [res.voucher, ...(prev.vouchers || [])]
            }
          : prev
      );
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  // 5. Đặt hàng (Server tự tính giá, kiểm tra voucher & cộng điểm)
  const placeOrder = async (orderData, usedVoucherCode = null) => {
    const res = await ordersApi.create({
      ...orderData,
      usedVoucherCode: usedVoucherCode || null
    });

    const newOrder = res.order;

    // Nếu đang đăng nhập thì đồng bộ lại thông tin user (điểm, voucher đã dùng, lịch sử đơn)
    if (currentUser) {
      try {
        const meRes = await authApi.me();
        setCurrentUser(meRes.user);
      } catch {
        // Nếu gọi /me lỗi tạm thời vẫn trả về đơn đã tạo thành công
      }
    }

    return newOrder;
  };

  // 6. Cập nhật hồ sơ cá nhân & địa chỉ đã lưu
  const updateProfile = async (payload) => {
    try {
      const res = await authApi.updateMe(payload);
      setCurrentUser(res.user);
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  // 7. Đổi mật khẩu
  const changePassword = async (currentPassword, newPassword) => {
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthLoading,
        isAuthModalOpen,
        setIsAuthModalOpen,
        register,
        login,
        logout,
        redeemReward,
        placeOrder,
        updateProfile,
        changePassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);