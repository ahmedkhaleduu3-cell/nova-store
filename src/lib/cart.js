import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "nova-cart";
const EVENT = "nova-cart-change";

export function readCart() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
}

export function addToCart(item, qty = 1) {
  const items = readCart();
  const existing = items.find((entry) => entry.product_id === item.product_id);
  const next = existing
    ? items.map((entry) =>
        entry.product_id === item.product_id ? { ...entry, qty: entry.qty + qty } : entry,
      )
    : [...items, { ...item, qty }];
  writeCart(next);
}

export function setCartQty(productId, qty) {
  const items = readCart();
  if (qty < 1) {
    writeCart(items.filter((entry) => entry.product_id !== productId));
    return;
  }
  writeCart(items.map((entry) => (entry.product_id === productId ? { ...entry, qty } : entry)));
}

export function removeFromCart(productId) {
  writeCart(readCart().filter((entry) => entry.product_id !== productId));
}

export function clearCart() {
  writeCart([]);
}

export function useCart() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const sync = () => setItems(readCart());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const count = items.reduce((sum, entry) => sum + entry.qty, 0);
  const subtotal = items.reduce((sum, entry) => sum + entry.qty * (Number(entry.price) || 0), 0);
  const currency = items[0]?.currency || "EGP";

  const updateQty = useCallback((productId, qty) => setCartQty(productId, qty), []);

  return { items, count, subtotal, currency, updateQty, removeItem: removeFromCart, clear: clearCart };
}