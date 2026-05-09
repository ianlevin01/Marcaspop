import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mp_cart')) || []; } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('mp_cart', JSON.stringify(items));
  }, [items]);

  function addItem(product, quantityBundles = 1) {
    setItems(prev => {
      const existing = prev.find(i => i.product_id === product.id);
      if (existing) {
        return prev.map(i => i.product_id === product.id
          ? { ...i, quantity_bundles: i.quantity_bundles + quantityBundles }
          : i
        );
      }
      return [...prev, {
        product_id: product.id,
        brand_id: product.brand_id,
        name: product.name,
        brand_name: product.brand_name,
        price_per_unit: product.price_per_unit,
        quantity_per_bundle: product.quantity_per_bundle,
        quantity_bundles: quantityBundles,
        image_url: product.images?.[0]?.image_url || null,
      }];
    });
  }

  function updateQty(productId, qty) {
    if (qty < 1) return removeItem(productId);
    setItems(prev => prev.map(i => i.product_id === productId ? { ...i, quantity_bundles: qty } : i));
  }

  function removeItem(productId) {
    setItems(prev => prev.filter(i => i.product_id !== productId));
  }

  function clear() {
    setItems([]);
  }

  const total = items.reduce((sum, i) => sum + i.quantity_bundles * i.quantity_per_bundle * i.price_per_unit, 0);
  const count = items.reduce((sum, i) => sum + i.quantity_bundles, 0);

  return (
    <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clear, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
