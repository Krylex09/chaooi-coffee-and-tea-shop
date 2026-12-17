import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  // Lấy giỏ hàng đã lưu từ localStorage (nếu có) để F5 không bị mất món
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem("chaooi_cart");
    return saved ? JSON.parse(saved) : [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedVoucher, setAppliedVoucher] = useState(null);

  // Tự động lưu giỏ hàng vào localStorage mỗi khi có thay đổi
  useEffect(() => {
    localStorage.setItem("chaooi_cart", JSON.stringify(cart));
  }, [cart]);

  // Hàm thêm món vào giỏ (Tách riêng từng ly nếu khác Size, Đường, Đá, Topping)
  const addToCart = (item) => {
    // Tạo mã định danh duy nhất cho cấu hình ly nước này
    const toppingIds = item.toppings
      ? item.toppings.map((t) => t.id).sort().join("-")
      : "";
    const cartItemId = `${item.id}_${item.matchaType || ""}_${item.milkType || ""}_${item.size || "M"}_${item.sugar || ""}_${item.ice || ""}_${toppingIds}`;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((i) => i.cartItemId === cartItemId);
      if (existingIndex > -1) {
        // Nếu giống hệt tùy chọn thì tăng số lượng
        const updated = [...prevCart];
        updated[existingIndex].quantity += item.quantity;
        return updated;
      } else {
        // Nếu khác tùy chọn thì thêm dòng mới
        return [...prevCart, { ...item, cartItemId }];
      }
    });

    setIsCartOpen(true); // Tự động mở ngăn kéo giỏ hàng cho khách thấy
  };

  // Tăng / giảm số lượng món
  const updateQuantity = (cartItemId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0) // Nếu về 0 thì tự xóa khỏi giỏ
    );
  };

  // Xóa hẳn 1 món
  const removeFromCart = (cartItemId) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartItemId !== cartItemId));
  };

  // Xóa sạch giỏ hàng sau khi đặt đơn thành công
  const clearCart = () => {
    setCart([]);
    setAppliedVoucher(null);
  };

  // Tính tổng số lượng ly/bánh trong giỏ (hiện trên icon Header)
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Tính tạm tính (chưa trừ mã giảm giá & phí ship)
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        subtotal,
        appliedVoucher,
        setAppliedVoucher
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);