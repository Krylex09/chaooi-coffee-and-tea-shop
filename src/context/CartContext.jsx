import { createContext, useContext, useState, useEffect } from "react";
import { useToast } from "./ToastContext";

const CartContext = createContext();

function normalizeCartItem(item) {
  const rawPrice = item?.unitPrice ?? item?.priceM ?? 0;
  return {
    ...item,
    unitPrice: Number(rawPrice) || 0,
    quantity: Math.max(1, Number(item?.quantity) || 1),
    toppings: Array.isArray(item?.toppings) ? item.toppings : []
  };
}

export function CartProvider({ children }) {
  const toast = useToast();

  // Lấy giỏ hàng đã lưu từ localStorage (nếu có) để F5 không bị mất món
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("chaooi_cart");
      const parsed = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeCartItem);
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Tự động lưu giỏ hàng vào localStorage mỗi khi có thay đổi
  useEffect(() => {
    try {
      localStorage.setItem("chaooi_cart", JSON.stringify(cart));
    } catch {
      // Bỏ qua lỗi ghi storage (ví dụ chế độ riêng tư hoặc đầy bộ nhớ)
    }
  }, [cart]);

  // Hàm thêm món vào giỏ (Tách riêng từng ly nếu khác Size, Đường, Đá, Topping)
  const addToCart = (item) => {
    const safeUnitPrice = Number(item.unitPrice ?? item.priceM) || 0;
    const safeQuantity = Math.max(1, Number(item.quantity) || 1);
    const toppingIds = Array.isArray(item.toppings)
      ? item.toppings.map((t) => t.id || t.name || t).sort().join("-")
      : "";
    const cartItemId = `${item.id}_${item.matchaType || ""}_${item.milkType || ""}_${item.size || "M"}_${item.sugar || ""}_${item.ice || ""}_${toppingIds}`;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((i) => i.cartItemId === cartItemId);
      if (existingIndex > -1) {
        return prevCart.map((existingItem, index) =>
          index === existingIndex
            ? {
                ...existingItem,
                unitPrice: safeUnitPrice,
                quantity: (Number(existingItem.quantity) || 0) + safeQuantity
              }
            : existingItem
        );
      }
      return [
        ...prevCart,
        {
          ...item,
          unitPrice: safeUnitPrice,
          quantity: safeQuantity,
          cartItemId
        }
      ];
    });

    setIsCartOpen(true);
    toast?.success(`Đã thêm ${safeQuantity}x ${item.name} vào giỏ!`);
  };

  // Tăng / giảm số lượng món
  const updateQuantity = (cartItemId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: (Number(item.quantity) || 0) + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Xóa hẳn 1 món
  const removeFromCart = (cartItemId) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartItemId !== cartItemId));
  };

  // Xóa sạch giỏ hàng sau khi đặt đơn thành công
  const clearCart = () => {
    setCart([]);
  };

  // Tính tổng số lượng ly/bánh trong giỏ (hiện trên icon Header)
  const totalItems = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  // Tính tạm tính (chưa trừ mã giảm giá & phí ship)
  const subtotal = cart.reduce(
    (sum, item) => sum + (Number(item.unitPrice) || 0) * (Number(item.quantity) || 0),
    0
  );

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
        subtotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);