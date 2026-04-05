import { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

const STORAGE_KEY = "healcart_cart";

function normalize(items) {
  return Array.isArray(items) ? items : [];
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return normalize(JSON.parse(raw));
    } catch {
      return [];
    }
  });

  const totalPrice = useMemo(() => {
    return cart.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 0), 0);
  }, [cart]);

  const persist = (next) => {
    setCart(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  function addItem(item, quantity = 1) {
    if (!item?.medicineId) return;
    const qty = Number(quantity || 1);
    persist(
      cart.some((x) => x.medicineId === item.medicineId)
        ? cart.map((x) =>
            x.medicineId === item.medicineId ? { ...x, quantity: x.quantity + qty } : x
          )
        : [...cart, { ...item, quantity: qty }]
    );
  }

  function removeItem(medicineId) {
    persist(cart.filter((it) => it.medicineId !== medicineId));
  }

  function updateQuantity(medicineId, quantity) {
    const q = Number(quantity);
    if (!Number.isFinite(q) || q < 1) {
      removeItem(medicineId);
      return;
    }
    persist(cart.map((it) => (it.medicineId === medicineId ? { ...it, quantity: q } : it)));
  }

  function clearCart() {
    persist([]);
  }

  const value = useMemo(
    () => ({ cart, totalPrice, addItem, removeItem, updateQuantity, clearCart }),
    [cart, totalPrice]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

