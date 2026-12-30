import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { products as fallbackProducts, toppingsList as fallbackToppings, categories } from "../data/products";
import { menuApi } from "../services/api";

const MenuContext = createContext();

export function MenuProvider({ children }) {
  const [products, setProducts] = useState(fallbackProducts);
  const [toppings, setToppings] = useState(fallbackToppings);
  const [isMenuLoading, setIsMenuLoading] = useState(true);

  const refreshMenu = useCallback(async () => {
    try {
      const [prodRes, topRes] = await Promise.all([
        menuApi.getProducts(),
        menuApi.getToppings()
      ]);
      if (Array.isArray(prodRes.products) && prodRes.products.length > 0) {
        setProducts(prodRes.products);
      }
      if (Array.isArray(topRes.toppings) && topRes.toppings.length > 0) {
        setToppings(topRes.toppings);
      }
    } catch {
      // Giữ nguyên dữ liệu fallback nếu backend chưa sẵn sàng
    } finally {
      setIsMenuLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMenu();
  }, [refreshMenu]);

  return (
    <MenuContext.Provider value={{ products, toppings, categories, isMenuLoading, refreshMenu }}>
      {children}
    </MenuContext.Provider>
  );
}

export const useMenu = () => useContext(MenuContext);